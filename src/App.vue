<script setup lang="ts">
import AccountForm from './components/AccountForm.vue'
</script>

<template>
  <div class="app-container p-4">
    <AccountForm />
    <ConfirmDialog />
  </div>
</template>

<style>
.app-container {
  max-width: 800px;
  margin: 0 auto;
}
</style>