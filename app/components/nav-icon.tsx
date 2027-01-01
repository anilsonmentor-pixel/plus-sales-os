const paths={
 home:"M3 11.5 12 4l9 7.5M5.5 10v10h13V10M10 20v-6h4v6",
 crm:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M16 4.5a3.5 3.5 0 0 1 0 6.5M18 14.5a6.5 6.5 0 0 1 3.5 5.5",
 marketing:"M4 10v4h3l9 5V5L7 10H4ZM19.5 9a4 4 0 0 1 0 6M8 15l1.5 5",
 sales:"M3 17l6-6 4 4 8-8M15 7h6v6",
 tasks:"M9 11l3 3 8-8M20 12v7H4V5h11",
 reports:"M4 20V10M10 20V4M16 20v-7M22 20H2",
 settings:"M4 7h10M18 7h2M4 17h2M10 17h10M16 4v6M8 14v6",
 inbox:"M3 6h18v12H3zM3 7l9 7 9-7",
 lead:"M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM2.5 20a6.5 6.5 0 0 1 13 0M18.5 8v6M15.5 11h6",
 proposal:"M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5",
 projects:"M3 6h6l2 3h10v10H3z",
 payments:"M3 6h18v12H3zM3 10h18M7 15h4",
 search:"M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM15.5 15.5 21 21",
} as const;
export type IconName=keyof typeof paths;
export default function NavIcon({name}:{name:IconName}){
 return <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]}/></svg>;
}
