import { redirect } from 'next/navigation';

export default function MyRentalsRedirectPage() {
  redirect('/dashboard/rentals');
}
