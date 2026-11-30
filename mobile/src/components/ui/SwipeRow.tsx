import { useRef } from "react";
import { View, Text, StyleSheet, Animated, PanResponder, Pressable } from "react-native";
import { C } from "../../theme/tokens";
import { MIcon } from "./MIcon";
import { shouldCaptureSwipe, swipeDecision, SWIPE_CAPTURE_MIN, SWIPE_OPEN_WIDTH } from "../../lib/swipeDecision";

/**
 * Fila deslizable: swipe a la izquierda REVELA el botón rojo "Borrar"; soltar
 * NO borra. Tocar el botón dispara `onDelete` (el llamador pide confirmación).
 * Tocar la fila abierta o deslizar a la derecha la cierra.
 * Se reutiliza en Movimientos (transacciones) y Presupuestos (limites).
 */
export function SwipeRow({ children, onDelete, deleteLabel = "Borrar" }: {
  children: React.ReactNode;
  onDelete: () => void;
  deleteLabel?: string;
}) {
  const tx = useRef(new Animated.Value(0)).current;
  const openRef = useRef(false);

  const settle = (next: boolean) => {
    openRef.current = next;
    Animated.spring(tx, { toValue: next ? -SWIPE_OPEN_WIDTH : 0, useNativeDriver: false }).start();
  };

  const pan = useRef(
    PanResponder.create({
      // Abierta: captura el toque desde el inicio (fase capture) para que
      // tocarla la cierre en vez de abrir el editor.
      onStartShouldSetPanResponderCapture: () => openRef.current,
      // Tolerante al componente vertical: |dx| > 8 y |dx| > |dy|*0.6.
      // Si el movimiento es mayormente vertical, no captura (la lista scrollea).
      onMoveShouldSetPanResponder: (_, g) => shouldCaptureSwipe(g.dx, g.dy),
      onPanResponderTerminationRequest: () => false,
      onPanResponderMove: (_, g) => {
        const base = openRef.current ? -SWIPE_OPEN_WIDTH : 0;
        tx.setValue(Math.max(-SWIPE_OPEN_WIDTH, Math.min(0, base + g.dx)));
      },
      onPanResponderRelease: (_, g) => {
        const tapped = Math.abs(g.dx) <= SWIPE_CAPTURE_MIN && Math.abs(g.dy) <= SWIPE_CAPTURE_MIN;
        if (openRef.current && tapped) { settle(false); return; }
        const decision = swipeDecision(g.dx, g.dy, openRef.current);
        if (decision === "reveal") settle(true);
        else if (decision === "close") settle(false);
        else settle(openRef.current);
      },
      onPanResponderTerminate: () => settle(openRef.current),
    })
  ).current;

  const handleDelete = () => {
    settle(false);
    onDelete();
  };

  return (
    <View style={s.swipeWrap}>
      <Pressable
        style={s.deleteBg}
        onPress={handleDelete}
        accessibilityRole="button"
        accessibilityLabel={deleteLabel}
      >
        <MIcon name="trash-can" size={20} color="#fff" />
        <Text style={s.deleteText}>{deleteLabel}</Text>
      </Pressable>
      <Animated.View style={{ transform: [{ translateX: tx }] }} {...pan.panHandlers}>{children}</Animated.View>
    </View>
  );
}
const s = StyleSheet.create({
  swipeWrap: { marginBottom: 8, borderRadius: 12, overflow: "hidden" },
  deleteBg: { position: "absolute", right: 0, top: 0, bottom: 0, width: SWIPE_OPEN_WIDTH, backgroundColor: C.negative, alignItems: "center", justifyContent: "center", borderRadius: 12, flexDirection: "row", gap: 4 },
  deleteText: { color: "#fff", fontWeight: "700", fontSize: 12 },
});
