CREATE OR REPLACE FUNCTION public.recalcular_puntos_reputacion_ayudante(
  p_id_ayudante BIGINT
)
RETURNS VOID
LANGUAGE SQL
AS $$
  UPDATE public.ayudante AS ayudante
  SET puntos_reputacion = COALESCE(
    (
      SELECT AVG(evaluacion.valoracion)::DOUBLE PRECISION
      FROM public.evaluacion AS evaluacion
      JOIN public.ayudantia AS ayudantia
        ON ayudantia.id_ayudantia = evaluacion.id_ayudantia
      JOIN public.solicitud_ayudantia AS solicitud
        ON solicitud.id_solicitud = ayudantia.id_solicitud
      WHERE solicitud.id_ayudante = p_id_ayudante
    ),
    0.0
  )
  WHERE ayudante.id_ayudante = p_id_ayudante;
$$;

CREATE OR REPLACE FUNCTION public.actualizar_puntos_reputacion_ayudante()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
DECLARE
  id_ayudante_anterior BIGINT;
  id_ayudante_nuevo BIGINT;
BEGIN
  IF TG_OP <> 'INSERT' THEN
    SELECT solicitud.id_ayudante
    INTO id_ayudante_anterior
    FROM public.ayudantia AS ayudantia
    JOIN public.solicitud_ayudantia AS solicitud
      ON solicitud.id_solicitud = ayudantia.id_solicitud
    WHERE ayudantia.id_ayudantia = OLD.id_ayudantia;

    IF id_ayudante_anterior IS NOT NULL THEN
      PERFORM public.recalcular_puntos_reputacion_ayudante(id_ayudante_anterior);
    END IF;
  END IF;

  IF TG_OP <> 'DELETE' THEN
    SELECT solicitud.id_ayudante
    INTO id_ayudante_nuevo
    FROM public.ayudantia AS ayudantia
    JOIN public.solicitud_ayudantia AS solicitud
      ON solicitud.id_solicitud = ayudantia.id_solicitud
    WHERE ayudantia.id_ayudantia = NEW.id_ayudantia;

    IF id_ayudante_nuevo IS NOT NULL
      AND id_ayudante_nuevo IS DISTINCT FROM id_ayudante_anterior THEN
      PERFORM public.recalcular_puntos_reputacion_ayudante(id_ayudante_nuevo);
    ELSIF id_ayudante_nuevo IS NOT NULL AND TG_OP = 'INSERT' THEN
      PERFORM public.recalcular_puntos_reputacion_ayudante(id_ayudante_nuevo);
    END IF;
  END IF;

  IF TG_OP = 'DELETE' THEN
    RETURN OLD;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_actualizar_puntos_reputacion_ayudante
  ON public.evaluacion;

CREATE TRIGGER trg_actualizar_puntos_reputacion_ayudante
AFTER INSERT OR UPDATE OR DELETE ON public.evaluacion
FOR EACH ROW
EXECUTE FUNCTION public.actualizar_puntos_reputacion_ayudante();

UPDATE public.ayudante AS ayudante
SET puntos_reputacion = COALESCE(
  (
    SELECT AVG(evaluacion.valoracion)::DOUBLE PRECISION
    FROM public.evaluacion AS evaluacion
    JOIN public.ayudantia AS ayudantia
      ON ayudantia.id_ayudantia = evaluacion.id_ayudantia
    JOIN public.solicitud_ayudantia AS solicitud
      ON solicitud.id_solicitud = ayudantia.id_solicitud
    WHERE solicitud.id_ayudante = ayudante.id_ayudante
  ),
  0.0
);
