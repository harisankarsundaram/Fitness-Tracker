import React from 'react';

export default function Button({ children, variant='primary', className='', ...props }){
  const base = 'inline-flex items-center justify-center font-medium';
  if(variant==='primary') return <button className={`${base} btn-primary ${className}`} {...props}>{children}</button>;
  if(variant==='ghost') return <button className={`${base} px-3 py-2 rounded-md bg-transparent border border-[var(--border-subtle)] ${className}`} {...props}>{children}</button>;
  if(variant==='danger') return <button className={`${base} px-3 py-2 rounded-md bg-red-600 text-white ${className}`} {...props}>{children}</button>;
  return <button className={`${base} ${className}`} {...props}>{children}</button>;
}
