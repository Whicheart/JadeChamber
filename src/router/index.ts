import { createRouter, createWebHistory } from 'vue-router'
import type { RouteLocationNormalized } from 'vue-router'

import MainLayout from '../layouts/MainLayout.vue'

let previousRoute: RouteLocationNormalized | null = null

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  scrollBehavior(_to, _from, savedPosition) {
    return savedPosition ?? { top: 0 }
  },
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
          path: 'account',
          component: () => import('../layouts/AccountLayout.vue'),
          children: [
            {
              path: '',
              name: 'account-overview',
              component: () => import('../views/account/AccountOverviewView.vue'),
            },
            {
              path: 'characters',
              name: 'account-characters',
              component: () => import('../views/account/CharacterListView.vue'),
            },
            {
              path: 'characters/:avatarId',
              name: 'account-character-panel',
              component: () => import('../views/account/CharacterPanelView.vue'),
            },
            {
              path: 'artifacts',
              name: 'account-artifacts',
              component: () => import('../views/account/ArtifactBackpackView.vue'),
            },
            {
              path: 'settings',
              name: 'account-settings',
              component: () => import('../views/account/AccountSettingsView.vue'),
            },
          ],
        },
        {
          path: 'account/bind',
          name: 'account-bind',
          component: () => import('../views/account/BindUidView.vue'),
        },
        {
          path: 'account/sync',
          name: 'account-sync',
          component: () => import('../views/account/SyncAccountView.vue'),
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

router.beforeEach((_to, from) => {
  previousRoute = from
})

/** 上一个已完成导航的来源路由。 */
export function getPreviousRoute(): RouteLocationNormalized | null {
  return previousRoute
}

export default router
