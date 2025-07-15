import { Slot } from 'expo-router';
import { useAuth } from '../../../context/authContext';
import { useEffect } from 'react';
import { useRouter } from 'expo-router';

export default function TherapistLayout() {
  const { userRole } = useAuth();
  const router = useRouter();

  useEffect(() => {
    // Protect therapist routes - redirect to home if not a therapist
    if (userRole && userRole.toLowerCase() !== 'therapist') {
      router.replace('/');
    }
  }, [userRole]);

  return <Slot />;
}
