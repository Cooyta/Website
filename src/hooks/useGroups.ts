import { useState, useEffect } from 'react';

export const useGroups = () => {
  // TODO: Implement groups fetching
  return {
    groups: [],
    loading: false,
    error: null,
  };
};