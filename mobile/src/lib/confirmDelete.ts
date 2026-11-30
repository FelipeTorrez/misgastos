/**
 * Confirmación explícita antes de un DELETE. Sin confirmar no se borra nada.
 * Se inyecta `alert` (Alert.alert en la app) y `remove` (el deleter real) para
 * poder probar el flujo sin tocar red.
 */

export type AlertStyle = "default" | "cancel" | "destructive";

export type AlertButtonSpec = {
  text: string;
  style?: AlertStyle;
  onPress?: () => void;
};

export type AlertFn = (title: string, message: string, buttons: AlertButtonSpec[]) => void;

export const DELETE_CANCEL_LABEL = "Cancelar";
export const DELETE_CONFIRM_LABEL = "Eliminar";
export const DELETE_WARNING = "Esta acción no se puede deshacer";

/** Cuerpo del Alert: "Jumbo · $79.990" + advertencia. */
export function deleteMessage(label: string): string {
  return `${label}\n\n${DELETE_WARNING}`;
}

/**
 * Pregunta antes de borrar. Solo el botón destructivo invoca `remove`;
 * "Cancelar" no toca nada.
 */
export function confirmDelete(opts: {
  title: string;
  label: string;
  alert: AlertFn;
  remove: () => void | Promise<void>;
}): void {
  opts.alert(opts.title, deleteMessage(opts.label), [
    { text: DELETE_CANCEL_LABEL, style: "cancel" },
    {
      text: DELETE_CONFIRM_LABEL,
      style: "destructive",
      onPress: () => {
        void opts.remove();
      },
    },
  ]);
}
