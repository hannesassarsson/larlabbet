import type { Backend, BoardWidget, ClassRoom } from '../../backend';

/** Det som delas mellan tavlan och widgetarna. */
export interface BoardCtx {
  backend: Backend | null;
  /** Inloggad som lärare (krävs för klassens elever och för att spara). */
  teacher: boolean;
  classes: ClassRoom[] | null;
  classId?: string;
  setClassId: (id: string | undefined) => void;
  /** Elever som inte är här idag. Bara i minnet, sparas aldrig. */
  absent: Set<string>;
  toggleAbsent: (studentId: string) => void;
}

export interface WidgetProps {
  w: BoardWidget;
  /** Ändra widgetens inställningar. */
  set: (patch: Record<string, unknown>) => void;
  ctx: BoardCtx;
  editing: boolean;
  setEditing: (on: boolean) => void;
}

/** Läser en inställning med standardvärde. */
export function opt<T>(w: BoardWidget, key: string, fallback: T): T {
  const v = w.settings?.[key];
  return v === undefined || v === null ? fallback : (v as T);
}
