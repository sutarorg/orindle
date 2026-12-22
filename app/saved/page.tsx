import { redirect } from 'next/navigation';
/** Legacy path; favourites is the single saved-items page. */
export default function SavedPage() { redirect('/favourites'); }
