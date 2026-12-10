<script setup lang="ts">
import { onBeforeUnmount, ref } from "vue";
import { TheChessboard, type BoardApi } from "vue3-chessboard";
import "vue3-chessboard/style.css";

import { ChessEngine } from "~/utils/ChessEngine";

let boardApi: BoardApi | null = null;
let engine: ChessEngine | null = null;

const gameKey = ref(0);

function onBoardCreated(api: BoardApi) {
  boardApi = api;
  engine = new ChessEngine(api);
}

function onMove() {
  if (!boardApi || !engine) return;

  if (boardApi.getTurnColor() !== "black") return;

  const history = boardApi.getHistory(true);

  const moves = history.map((move) =>
    typeof move === "string" ? move : move.lan,
  );

  engine.play(moves);
}
const winner = ref<"White" | "Black" | null>(null);
const isDraw = ref(false);
function onCheckmate(loser: "white" | "black") {
  winner.value = loser === "white" ? "Black" : "White";
}
function onDraw() {
  isDraw.value = true;
}
function newGame() {
  engine?.destroy();
  engine = null;
  boardApi = null;

  winner.value = null;
  isDraw.value = false;

  gameKey.value++;
}

onBeforeUnmount(() => {
  engine?.destroy();
});
</script>

<template>
  <div class="chess-app" data-no-drag>
    <!-- <h2 class="chess-app__title">Chess vs Computer</h2> -->
    <div class="chess-app__content">
      <div v-if="winner" class="chess-app__result">
        <h2>♛ Checkmate!</h2>
        <p>{{ winner }} wins!</p>
      </div>

      <div v-else-if="isDraw" class="chess-app__result">
        <h2>½–½ Draw!</h2>
        <p>The game ended in a draw.</p>
      </div>
    </div>
    <div class="chess-app__toolbar">
      <div class="chess-app__games-count">Games played: {{ gameKey }}</div>
      <button @click="newGame">New Game</button>
    </div>
    <div class="chess-app__board">
      <ClientOnly>
        <TheChessboard
          :key="gameKey"
          player-color="white"
          @board-created="onBoardCreated"
          @move="onMove"
          @checkmate="onCheckmate"
          @draw="onDraw"
          @stalemate="onDraw"
        />
      </ClientOnly>
    </div>
  </div>
</template>

<style scoped lang="scss">
.chess-app {
  display: flex;
  flex-direction: column;
  align-items: center;
  overflow: hidden;
  width: 100%;
  min-width: 0;
  height: 100%;
  min-height: 0;

  overflow-y: auto;
  padding: 12px;

  &__content {
    position: fixed;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    z-index: 1000;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    max-width: 670px;
    margin-bottom: 16px;
  }
  &__result {
    padding: 16px;
    border-radius: 12px;
    background: #e8f5e9;
    text-align: center;

    h2 {
      color: #2e7d32;
      font-size: 24px;
    }

    p {
      margin-top: 8px;
      color: #333;
      font-size: 18px;
      font-weight: 600;
    }
  }
  &__board {
    display: block;
    overflow: hidden;
    width: 100%;
    max-width: 670px;
    aspect-ratio: 1 / 1;
    min-width: 0;
    aspect-ratio: 1 / 1;

    flex-shrink: 0;
  }

  @media (max-width: 768px) {
    &__board {
      width: 100%;
      max-width: 100%;
    }
  }

  &__toolbar {
    width: 100%;
    max-width: 670px;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;

    gap: 16px;

    margin-bottom: 16px;

    h2 {
      font-size: 18px;
    }

    button {
      padding: 8px 14px;
      border: 0;
      border-radius: 6px;
      margin-top: 10px;
      background: #468b66;
      color: white;
      cursor: pointer;
    }
  }

  &__games-count {
    font-size: 20px;

    color: #000;
  }
}
</style>
