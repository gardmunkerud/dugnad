import { Suspense } from 'react';
import TaskDetail from './TaskDetail';

export default function Page() {
  return <Suspense fallback={<div className="card text-muted">Laster …</div>}><TaskDetail /></Suspense>;
}
