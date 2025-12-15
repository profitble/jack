import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

export default function Index() {
  const [shouldRedirect, setShouldRedirect] = useState(false);

  useEffect(() => {
    // Small delay to ensure route tree is ready
    const timer = setTimeout(() => setShouldRedirect(true), 0);
    return () => clearTimeout(timer);
  }, []);

  if (!shouldRedirect) return null;
  return <Redirect href="/(public)/home" />;
}