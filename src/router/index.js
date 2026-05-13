import { createRouter, createWebHashHistory } from 'vue-router'
import HomeView from '../views/HomeView.vue'
import GameView from '../views/GameView.vue'
import VictoryView from '../views/VictoryView.vue'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    { path: '/', component: HomeView },
    { path: '/game', component: GameView },
    { path: '/victory', component: VictoryView },
  ],
})

export default router
