import type { ComponentType } from 'react';
import type { WidgetType } from '../../backend';
import type { SymbolId } from '../../tavla/symbols';
import type { WidgetProps } from './types';
import Timer from './widgets/Timer';
import { Grupper, Slump } from './widgets/Klass';
import Arbetslage from './widgets/Arbetslage';
import Ljud from './widgets/Ljud';
import { Schema, Text } from './widgets/Text';
import Quiz from './widgets/Quiz';
import Bild from './widgets/Bild';

export interface WidgetDef {
  label: string;
  hint: string;
  icon: SymbolId;
  /** Har ett "Ändra"-läge (penna i rubriken). */
  editable?: boolean;
  Component: ComponentType<WidgetProps>;
}

/** Ordningen här är ordningen i menyn. */
export const WIDGETS: Record<WidgetType, WidgetDef> = {
  timer: { label: 'Timer', hint: 'Nedräkning med signal', icon: 'timglas', Component: Timer },
  slump: { label: 'Namnslumpare', hint: 'Vem är på tur?', icon: 'tarning', Component: Slump },
  grupper: { label: 'Gruppskapare', hint: 'Dela klassen i grupper', icon: 'grupper', Component: Grupper },
  arbetslage: { label: 'Arbetsläge', hint: 'Tyst, viska, samarbeta, fråga', icon: 'arbetslage', Component: Arbetslage },
  ljud: { label: 'Ljudmätare', hint: 'Hur högt är det?', icon: 'ljudmatare', Component: Ljud },
  text: { label: 'Text', hint: 'Instruktioner i stor text', icon: 'textruta', editable: true, Component: Text },
  schema: { label: 'Dagens schema', hint: 'Lektioner och tider', icon: 'schema', editable: true, Component: Schema },
  quiz: { label: 'Klassquiz', hint: 'Kod och QR-kod stort', icon: 'quizkod', Component: Quiz },
  bild: { label: 'Bild', hint: 'En symbol med text', icon: 'stjarna', editable: true, Component: Bild },
};

export const WIDGET_ORDER = Object.keys(WIDGETS) as WidgetType[];
