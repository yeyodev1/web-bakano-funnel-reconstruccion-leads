<script setup lang="ts">
import { dolores } from '@/data/reconstruccion'
</script>

<template>
  <section id="dolor" class="hist">
    <div class="hist__in">
      <div class="hist__col">
        <div class="hist__cab">
          <span class="hist__eyebrow"><b>01</b> Este diciembre</span>
          <h2 class="hist__h2">
            ¿Cuántos pedidos vas a perder <em>por no contestar a tiempo?</em>
          </h2>
          <p class="hist__sub">Lo que le pasa a un negocio sin una web que venda.</p>
        </div>

        <ol class="hist__timeline">
          <li
            v-for="(h, i) in dolores"
            :key="h.titulo"
            class="hist__hito"
            :class="{ 'is-hoy': i === dolores.length - 1 }"
          >
            <span class="hist__punto"><i class="fa-solid" :class="h.icono"></i></span>
            <div>
              <span class="hist__fecha">{{ h.fecha }}</span>
              <h3>{{ h.titulo }}</h3>
              <p>{{ h.texto }}</p>
            </div>
          </li>
        </ol>
      </div>
    </div>
  </section>
</template>

<style scoped lang="scss">
@use '@/styles/reconstruccion.scss' as r;

.hist {
  @include r.seccion;

  // Todo en una sola columna, de arriba hacia abajo: historia y luego los videos.
  &__in {
    display: flex;
    width: 100%;
    max-width: 1040px;
    flex-direction: column;
    gap: 2.5rem;
  }

  &__col {
    display: flex;
    flex: 1;
    min-width: 0;
    flex-direction: column;
  }

  &__eyebrow {
    @include r.eyebrow;
  }

  &__h2 {
    margin: 0;
    font-family: 'Outfit', sans-serif;
    font-size: clamp(1.8rem, 7vw, 2.7rem);
    font-weight: 800;
    letter-spacing: -0.01em;
    line-height: 1.08;
    em {
      color: $BAKANO-PINK;
      font-style: normal;
    }
  }

  &__sub {
    margin: 0.7rem 0 0;
    color: rgba($BAKANO-LIGHT, 0.6);
    font-size: 0.98rem;
  }

  // Línea vertical que une los hitos: se lee como una historia, no como una lista.
  &__timeline {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 1.6rem;
    margin: 2rem 0 0;
    padding: 0;
    list-style: none;

    &::before {
      position: absolute;
      top: 8px;
      bottom: 8px;
      left: 19px;
      width: 2px;
      background: rgba(#fff, 0.12);
      content: '';
    }
  }

  &__hito {
    position: relative;
    display: flex;
    gap: 1.1rem;

    h3 {
      margin: 0.25rem 0 0;
      font-family: 'Outfit', sans-serif;
      font-size: 1.15rem;
      line-height: 1.25;
    }
    p {
      margin: 0.35rem 0 0;
      color: rgba($BAKANO-LIGHT, 0.72);
      font-size: 0.95rem;
      line-height: 1.6;
    }

    &.is-hoy {
      .hist__punto {
        border-color: $BAKANO-PINK;
        background: $BAKANO-PINK;
        color: #fff;
      }
      h3 {
        color: $BAKANO-PINK;
      }
    }
  }

  &__punto {
    position: relative;
    display: flex;
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    align-items: center;
    justify-content: center;
    border: 1px solid rgba(#fff, 0.18);
    border-radius: 50%;
    background: $BAKANO-DARK;
    color: rgba($BAKANO-LIGHT, 0.85);
    font-size: 0.9rem;
  }

  &__fecha {
    color: rgba($BAKANO-LIGHT, 0.45);
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.72rem;
    letter-spacing: 0.1em;
    text-transform: uppercase;
  }
}
</style>
