import React, { createContext, useContext, useState } from 'react';

interface FilterContextType {
  isFilterActive: boolean;
  toggleFilter: () => void;
  enableFilter: () => void;
  disableFilter: () => void;
}

const FilterContext = createContext<FilterContextType | undefined>(undefined);

export const FilterProvider = ({ children }: { children: React.ReactNode }) => {
  const [isFilterActive, setIsFilterActive] = useState(false);

  const toggleFilter = () => setIsFilterActive((prev) => !prev);
  const enableFilter = () => setIsFilterActive(true);
  const disableFilter = () => setIsFilterActive(false);

  return (
    <FilterContext.Provider value={{ isFilterActive, toggleFilter, enableFilter, disableFilter }}>
      {children}
    </FilterContext.Provider>
  );
};

export const useFilterContext = () => {
  const context = useContext(FilterContext);
  if (!context) {
    throw new Error('useFilterContext must be used within a FilterProvider');
  }
  return context;
};