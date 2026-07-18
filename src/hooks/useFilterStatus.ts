import { useFilterContext } from '../contexts/FilterContext';

export const useFilterStatus = () => {

  const { isFilterActive, toggleFilter, enableFilter, disableFilter } = useFilterContext();
  return { isFilterActive, toggleFilter, enableFilter, disableFilter };
};
