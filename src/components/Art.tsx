export default function Art({ name, className = '' }: { name: string; className?: string }) {
  return (
    <>
      <img src={`/art/day/${name}.jpg`} alt="" className={`pointer-events-none dark:hidden ${className}`} />
      <img src={`/art/night/${name}.jpg`} alt="" className={`pointer-events-none hidden dark:block ${className}`} />
    </>
  );
}
