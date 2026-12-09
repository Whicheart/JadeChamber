import { createRouter, createWebHistory } from 'vue-router'

import MainLayout from '../layouts/MainLayout.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        { path: '', redirect: '/avatars' },
        {
          path: 'avatars',
          name: 'avatars',
          component: () => import('../views/AvatarListView.vue'),
        },
        {
          path: 'avatars/:id',
          name: 'avatar-detail',
          component: () => import('../views/AvatarDetailView.vue'),
        },
        {
          path: 'weapons',
          name: 'weapons',
          component: () => import('../views/WeaponListView.vue'),
        },
        {
          path: 'weapons/:id',
          name: 'weapon-detail',
          component: () => import('../views/WeaponDetailView.vue'),
        },
        {
          path: 'reliquaries',
          name: 'reliquaries',
          component: () => import('../views/ReliquaryListView.vue'),
        },
        {
          path: 'reliquaries/:id',
          name: 'reliquary-detail',
          component: () => import('../views/ReliquaryDetailView.vue'),
        },
        {
          path: 'monsters',
          name: 'monsters',
          component: () => import('../views/MonsterListView.vue'),
        },
        {
          path: 'monsters/:id',
          name: 'monster-detail',
          component: () => import('../views/MonsterDetailView.vue'),
        },
        {
          path: 'damage-formula',
          name: 'damage-formula',
          component: () => import('../views/DamageFormulaView.vue'),
        },
        {
          path: ':pathMatch(.*)*',
          name: 'not-found',
          component: () => import('../views/NotFoundView.vue'),
        },
      ],
    },
  ],
})

export default router
