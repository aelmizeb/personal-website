import Link from 'next/link';

// One static 404.html serves every language, so it speaks both.
export default function NotFound() {
  return (
    <div className="container max-w-3xl mx-auto px-4 py-24 text-center">
      <p className="text-7xl font-bold text-primary">404</p>
      <div className="mt-8 grid gap-10 sm:grid-cols-2">
        <section lang="fr">
          <h1 className="text-2xl font-bold">Page introuvable</h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">Cette page n&apos;existe pas ou a été déplacée.</p>
          <div className="mt-6 flex flex-col gap-2">
            <Link href="/fr/" className="font-semibold text-primary hover:underline">Retour à l&apos;accueil</Link>
            <Link href="/fr/articles/" className="font-semibold text-primary hover:underline">Lire les articles</Link>
          </div>
        </section>
        <section lang="en">
          <h1 className="text-2xl font-bold">Page not found</h1>
          <p className="mt-3 text-gray-600 dark:text-gray-300">This page does not exist or has moved.</p>
          <div className="mt-6 flex flex-col gap-2">
            <Link href="/en/" className="font-semibold text-primary hover:underline">Back to home</Link>
            <Link href="/en/articles/" className="font-semibold text-primary hover:underline">Read the articles</Link>
          </div>
        </section>
      </div>
    </div>
  );
}
