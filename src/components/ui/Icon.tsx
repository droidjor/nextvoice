const paths = {
  mail: "M3 5h18v14H3z M3 6l9 7 9-7",
  bookmark: "M6 3.25h12a1 1 0 0 1 1 1v16.5l-7-4.6-7 4.6V4.25a1 1 0 0 1 1-1Z",
  people: "M15 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2 M12.5 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M17 4a3.5 3.5 0 0 1 0 7m1 4q4 1 4 6",
  search: "M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0M16 16l5 5",
  person: "M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21q0-6 8-6t8 6",
  studio: "M3 21h18M5 21V3h10v18m0-14h5v14M9 7h2M9 11h2M9 15h2",
  cup: "M6 3h12v5c0 9-12 9-12 0zM6 5H2q0 6 4 6M18 5h4q0 6-4 6M12 15v5M7 21h10",
  mic: "M9 6a3 3 0 0 1 6 0v5a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4m-4 0h8",
  calendar: "M3 6q0-1 1-1h16q1 0 1 1v14H3zM3 10h18M8 3v4m8-4v4M8 15h2m4 0h2",
  arrow: "M4 12h16m-6-6 6 6-6 6",
  sound: "M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4",
  pin: "M12 22S4 14 4 9a8 8 0 1 1 16 0q0 5-8 13M15 9a3 3 0 1 1-6 0 3 3 0 0 1 6 0",
  edit: "M4 16 17 3l4 4-13 13-5 1zM14 6l4 4M13 21h8",
};

export default function Icon({ name }: { name: keyof typeof paths }) {
  return (
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={paths[name]} />
    </svg>
  );
}
