// Utility wrapper for responsive Card using React-Bootstrap only
import React from 'react';
import { Card } from 'react-bootstrap';

export default function ResponsiveCard({ children, ...props }) {
  return (
    <Card
      className="p-3 shadow-lg mx-auto"
      style={{ minWidth: 320, maxWidth: 400, width: '100%' }}
      {...props}
    >
      {children}
    </Card>
  );
}
