import Image from 'next/image';

type LogoProps = {
  className?: string;
};

export default function Logo({ className = '' }: LogoProps) {
  return (
    <span
      className={`inline-flex h-10 w-8 shrink-0 items-center justify-center overflow-hidden rounded-full ${className}`}
    >
      <Image
        src="/qbold-bird-logo.webp"
        alt=""
        width={56}
        height={56}
        priority
        className="h-10 w-10 max-w-none shrink-0 object-cover object-center"
      />
    </span>
  );
}
