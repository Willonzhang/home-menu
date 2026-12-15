<script setup>
defineProps({
    visible: Boolean,
    title: { type: String, default: '' },
    message: { type: String, default: '' },
    confirmText: { type: String, default: '确定' },
    cancelText: { type: String, default: '取消' },
})
const emit = defineEmits(['confirm', 'cancel'])
</script>
<template>
	<Transition name="confirm">
		<div v-if="visible" class="confirm-dialog" @click.self="emit('cancel')">
			<div class="panel" role="dialog" aria-modal="true">
				<h2 v-if="title" class="title">{{ title }}</h2>
				<p class="message">{{ message }}</p>
				<div class="actions">
					<button class="btn btn-secondary" @click="emit('cancel')">{{ cancelText }}</button>
					<button class="btn btn-primary" @click="emit('confirm')">{{ confirmText }}</button>
				</div>
			</div>
		</div>
	</Transition>
</template>
<style lang="less" scoped>
.confirm-dialog {
	position: fixed;
	inset: 0;
	z-index: 40;
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
	background: rgba(0, 0, 0, 0.5);
}

.panel {
	width: 100%;
	max-width: 320px;
	background: #fff;
	border-radius: 16px;
	padding: 24px 20px 20px;
	text-align: center;
}

.title {
	font-size: 16px;
	font-weight: 600;
	color: @gray-9;
}

.message {
	margin-top: 8px;
	font-size: 14px;
	line-height: 22px;
	color: @gray-8;
}

.actions {
	display: flex;
	gap: 12px;
	margin-top: 20px;
}

.btn {
	flex: 1;
	height: 40px;
	border: none;
	border-radius: 10px;
	font-size: 15px;
	cursor: pointer;
}

.btn-primary {
	background: @primary-color;
	color: #fff;

	&:hover {
		background: #f2571f;
	}
}

.btn-secondary {
	background: @gray-5;
	color: @gray-8;

	&:hover {
		background: #ebebeb;
	}
}

//弹层动效
.confirm {
	&-enter-active {
		transition: opacity @duration-base ease;
	}
	&-leave-active {
		transition: opacity @duration-fast ease;
	}
	&-enter-from,
	&-leave-to {
		opacity: 0;
	}
	&-enter-from .panel,
	&-leave-to .panel {
		transform: scale(0.96);
	}
	&-enter-active .panel {
		transition: transform @duration-base @ease-out;
	}
}
</style>