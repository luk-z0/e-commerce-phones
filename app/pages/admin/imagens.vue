<script setup lang="ts">
definePageMeta({ layout: 'admin', middleware: 'admin' })
useSeoMeta({ title: 'Imagens' })
</script>

<template>
  <div>
    <AdminHead title="Imagens" />
    <MediaLibrary />
  </div>
</template>
