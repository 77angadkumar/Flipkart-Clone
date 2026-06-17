export function Footer() {
  return (
    <footer className="mt-16 border-t border-slate-200 bg-white py-10 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-950 dark:text-slate-400">
      <div className="container-page grid gap-8 md:grid-cols-4">
        <div>
          <div className="text-xl font-black text-brand-blue">Bazaarly</div>
          <p className="mt-3 max-w-xs">Fast, polished commerce for modern India, with reliable checkout and realtime order updates.</p>
        </div>
        {["Help", "Company", "Policy"].map((heading) => (
          <div key={heading}>
            <h3 className="font-semibold text-slate-900 dark:text-white">{heading}</h3>
            <div className="mt-3 space-y-2">
              <p>Contact</p>
              <p>Shipping</p>
              <p>Returns</p>
            </div>
          </div>
        ))}
      </div>
    </footer>
  );
}
