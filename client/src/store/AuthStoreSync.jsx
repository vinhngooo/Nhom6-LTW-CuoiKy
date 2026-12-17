import { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { useAuth } from '../contexts/AuthContext';
import { resetFeed } from '../features/feed/feedSlice.js';

const AuthStoreSync = () => {
  const { user } = useAuth();
  const dispatch = useDispatch();
  const userId = user?.id ?? null;

  useEffect(() => {
    dispatch(resetFeed());
  }, [dispatch, userId]);

  return null;
};

export default AuthStoreSync;
