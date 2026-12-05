import { redirect } from 'next/navigation';

export default function ProductsIndexRedirectPage() {
  redirect('/catalog');
}
