// One-time cleanup for duplicate DEMO posts that earlier seed runs already
// created in the database. It does NOT drop or reset anything.
//
// Safety rules:
//   - Only looks at posts written by the 5 demo accounts, grouped by
//     (authorUsername, text). Posts by real users are never examined.
//   - In each duplicate group it keeps ONE post: the one with the most
//     engagement from non-demo users (real likes/comments), oldest on a tie.
//   - A duplicate is deleted only if it has zero engagement from non-demo
//     users. Any duplicate carrying real likes/comments is kept and reported.
//
// Dry run by default (prints what it would delete). To actually delete:
//   node dedupeDemoPosts.js --apply
require('dotenv').config();

const mongoose = require('mongoose');
const Post = require('./models/Post');

const DEMO_USERNAMES = ['ananya', 'rahul_dev', 'meera_k', 'vikram_s', 'priya_writes'];
const APPLY = process.argv.includes('--apply');

// Likes + comments made by anyone who is not a demo account.
function realEngagement(post) {
  const realLikes = (post.likes || []).filter(u => !DEMO_USERNAMES.includes(u)).length;
  const realComments = (post.comments || []).filter(
    c => !DEMO_USERNAMES.includes(c.username)
  ).length;
  return realLikes + realComments;
}

async function run() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is missing. Configure it in server/.env');
  }

  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log(APPLY ? 'MODE: APPLY (deleting)' : 'MODE: DRY RUN (nothing deleted)');

    const groups = await Post.aggregate([
      { $match: { authorUsername: { $in: DEMO_USERNAMES } } },
      {
        $group: {
          _id: { authorUsername: '$authorUsername', text: '$text' },
          ids: { $push: '$_id' },
          count: { $sum: 1 },
        },
      },
      { $match: { count: { $gt: 1 } } },
    ]);

    const toDelete = [];
    let keptWithRealEngagement = 0;

    for (const group of groups) {
      const posts = await Post.find({ _id: { $in: group.ids } }).lean();

      // Best post first: most real engagement, then oldest _id.
      posts.sort((a, b) => {
        const diff = realEngagement(b) - realEngagement(a);
        return diff !== 0 ? diff : String(a._id).localeCompare(String(b._id));
      });

      const [, ...extras] = posts; // posts[0] is the keeper

      for (const extra of extras) {
        if (realEngagement(extra) === 0) {
          toDelete.push(extra._id);
        } else {
          keptWithRealEngagement++;
          console.log(
            `KEPT (has real likes/comments): ${extra._id} by ${extra.authorUsername}`
          );
        }
      }
    }

    console.log('--------------------------------');
    console.log(`Duplicate groups found: ${groups.length}`);
    console.log(`Duplicates safe to delete: ${toDelete.length}`);
    console.log(`Duplicates kept (real engagement): ${keptWithRealEngagement}`);

    if (APPLY && toDelete.length > 0) {
      const res = await Post.deleteMany({ _id: { $in: toDelete } });
      console.log(`Deleted: ${res.deletedCount}`);
    } else if (!APPLY && toDelete.length > 0) {
      console.log('Re-run with --apply to delete them.');
    }
    console.log('--------------------------------');
  } finally {
    await mongoose.disconnect();
  }
}

run().catch(error => {
  console.error('DEDUPE ERROR:', error);
  process.exitCode = 1;
});

