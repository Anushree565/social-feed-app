import React, { useState } from 'react';
import PostComposer from './PostComposer';

// The dark-blue circular "+" button, fixed at the bottom center of the
// screen. Tapping it slides up a sheet with the post composer inside;
// tapping the backdrop or posting successfully closes it again.
export default function FabComposer({ onPostCreated }) {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button className="fab" onClick={() => setOpen(true)} aria-label="Create a post">
        +
      </button>

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(false)}>
          <div className="sheet-panel" onClick={(e) => e.stopPropagation()}>
            <div className="sheet-handle" />
            <PostComposer onPostCreated={onPostCreated} onDone={() => setOpen(false)} />
          </div>
        </div>
      )}
    </>
  );
}
