<template>
  <div class="app">
    <nav class="nav">
      <router-link to="/">首页</router-link>
      |
      <router-link to="/about">关于</router-link>
    </nav>

    <!-- 路由出口 -->
    <router-view />
  </div>
</template>

<style scoped>
.nav {
  padding: 16px;
}
.nav a {
  margin: 0 8px;
}
</style>
