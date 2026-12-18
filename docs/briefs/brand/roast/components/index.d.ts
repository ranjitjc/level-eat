import type * as React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** primary = roast fill with gold keyline, once per view. Default secondary. */
  variant?: 'primary' | 'secondary' | 'quiet';
  size?: 'md' | 'sm';
  /** Optional leading icon (an inline SVG in currentColor). */
  icon?: React.ReactNode;
}
export declare function Button(props: ButtonProps): React.ReactElement;

export interface BadgeProps { tone?: 'neutral' | 'success' | 'warning' | 'danger' | 'info' | 'gold'; children?: React.ReactNode; className?: string }
export declare function Badge(props: BadgeProps): React.ReactElement;

export interface AlertProps { tone?: 'success' | 'warning' | 'danger' | 'info'; title?: React.ReactNode; children?: React.ReactNode; action?: React.ReactNode; className?: string }
export declare function Alert(props: AlertProps): React.ReactElement;

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> { label: React.ReactNode; hint?: React.ReactNode; error?: React.ReactNode }
export declare function Input(props: InputProps): React.ReactElement;

export interface CardProps { title: React.ReactNode; eyebrow?: React.ReactNode; meta?: React.ReactNode; footer?: React.ReactNode; children?: React.ReactNode; className?: string }
export declare function Card(props: CardProps): React.ReactElement;

export interface TableColumn { key: string; label: React.ReactNode; align?: 'start' | 'end' }
export interface TableRow { id: string; cells: Record<string, React.ReactNode> }
export interface TableProps {
  columns: TableColumn[];
  rows: TableRow[];
  /** Accessible name for the table. */
  label?: string;
  selectedId?: string;
  /** When given, rows become selectable. Links inside the selected row are rendered as plain text. */
  onSelect?: (id: string) => void;
  className?: string;
}
export declare function Table(props: TableProps): React.ReactElement;

export interface ListItem { id: string; title: React.ReactNode; meta?: React.ReactNode; trailing?: React.ReactNode }
export interface ListProps { items: ListItem[]; label?: string; selectedId?: string; onSelect?: (id: string) => void; className?: string }
export declare function List(props: ListProps): React.ReactElement;

declare global { interface Window { Roast: { Button: typeof Button; Badge: typeof Badge; Alert: typeof Alert; Input: typeof Input; Card: typeof Card; Table: typeof Table; List: typeof List } } }
