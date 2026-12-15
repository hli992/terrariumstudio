export function BrandMark({ className = 'h-5 w-5' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M8.5 3.5H15.5L19.5 9.5L17.5 19.5H6.5L4.5 9.5L8.5 3.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path
        d="M6.2 15.5H17.8"
        stroke="currentColor"
        strokeWidth="1.2"
        strokeOpacity="0.55"
      />
      <path
        d="M12 15.5V10.5M12 12.2C12 10.6 13.4 9.5 14.8 9.6C14.7 11.1 13.5 12.2 12 12.2ZM12 13.4C12 11.9 10.6 10.9 9.3 11C9.4 12.4 10.5 13.4 12 13.4Z"
        stroke="#8ab08d"
        strokeWidth="1.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}
