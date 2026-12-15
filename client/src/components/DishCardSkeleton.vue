<template>
  <div class="skeleton-card">
    <div class="sk cover-sk" />
    <div class="info-sk">
      <div class="sk line name-sk" />
      <div class="sk line desc-sk" />
      <div class="meta-sk">
        <div class="sk line star-sk" />
        <div class="sk line time-sk" />
      </div>
    </div>
  </div>
</template>
<style lang="less" scoped>
.skeleton-card {
  background: #fff;
  border-radius: 12px;
  overflow: hidden;
}

.cover-sk {
  aspect-ratio: 4 / 3;
}

.info-sk {
  padding: 8px 10px 10px;
}

.line {
  height: 12px;
}

.name-sk {
  width: 50%;
  margin-bottom: 8px;
}

.desc-sk {
  width: 90%;
  margin-bottom: 10px;
}

.meta-sk {
  display: flex;
  justify-content: space-between;
}

.star-sk {
  width: 30px;
}

.time-sk {
  width: 40px;
}
</style>