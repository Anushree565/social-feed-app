import React, { createContext, useContext, useState } from 'react';

const SearchContext = createContext(null);

// Lets the search box live in the Navbar while the Feed page (which has
// the loaded posts) does the actual filtering.
export function SearchProvider({ children }) {
  const [search, setSearch] = useState('');
  return (
    <SearchContext.Provider value={{ search, setSearch }}>{children}</SearchContext.Provider>
  );
}

export function useSearch() {
  return useContext(SearchContext);
}
