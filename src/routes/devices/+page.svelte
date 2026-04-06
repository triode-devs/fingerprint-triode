<script>
	import { 
		Smartphone, 
		Activity, 
		MapPin, 
		Clock, 
		Radio, 
		ShieldCheck, 
		Plus, 
		Search,
		Cpu,
		Wifi,
		Battery
	} from 'lucide-svelte';

	let devices = $state([
		{ id: 'ESP32-1A2B', name: 'Main Entrance', location: 'Floor 1', last_seen: 'Just now', status: 'online' },
		{ id: 'ESP32-3C4D', name: 'Rear Gate', location: 'Ground Floor', last_seen: '12 mins ago', status: 'online' },
		{ id: 'ESP32-5E6F', name: 'Server Room', location: 'Floor 2', last_seen: '2 hours ago', status: 'offline' }
	]);
</script>

<div class="mt-32 px-6 pb-24">
	<div class="mb-6 flex items-center justify-between">
		<h2 class="text-xs font-bold uppercase tracking-widest text-gray-400">Registered Devices ({devices.length})</h2>
		<button class="flex h-10 items-center justify-center gap-1.5 rounded-xl bg-zinc-900 px-4 text-xs font-bold text-white shadow-lg shadow-zinc-900/20 active:scale-95">
			<Plus class="w-3.5 h-3.5" /> Register
		</button>
	</div>

	<div class="space-y-6">
		{#each devices as device}
			<div class="relative overflow-hidden rounded-4xl border border-gray-100 bg-white p-6 shadow-sm transition-all hover:shadow-md">
				<div class="flex items-center justify-between">
					<div class="flex items-center gap-4">
						<div class="relative">
							<div class={`h-14 w-14 overflow-hidden rounded-2xl bg-zinc-50 flex items-center justify-center ${device.status === 'online' ? 'text-zinc-600' : 'text-gray-300'}`}>
								<Cpu class="w-8 h-8" />
							</div>
							{#if device.status === 'online'}
								<span class="absolute -top-1 -right-1 h-4 w-4 rounded-full border-4 border-white bg-green-500 shadow-sm animate-pulse"></span>
							{:else}
								<span class="absolute -top-1 -right-1 h-4 w-4 rounded-full border-4 border-white bg-gray-400 shadow-sm"></span>
							{/if}
						</div>
						<div>
							<h3 class="text-base font-bold text-zinc-900">{device.name}</h3>
							<p class="text-[10px] font-bold text-gray-400 uppercase tracking-wider">{device.id}</p>
						</div>
					</div>
					<div class="flex flex-col items-end gap-1">
						<div class="flex items-center gap-1.5 text-[10px] font-bold text-gray-400">
							<Wifi class="w-3 h-3" /> 82%
						</div>
					</div>
				</div>

				<div class="mt-6 grid grid-cols-2 gap-4 rounded-2xl bg-gray-50/50 p-4">
					<div class="flex items-center gap-2">
						<MapPin class="w-4 h-4 text-gray-400" />
						<div>
							<p class="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Location</p>
							<p class="text-xs font-bold text-zinc-900 leading-tight">{device.location}</p>
						</div>
					</div>
					<div class="flex items-center gap-2">
						<Clock class="w-4 h-4 text-gray-400" />
						<div>
							<p class="text-[10px] font-bold text-gray-400 uppercase tracking-tighter">Last Seen</p>
							<p class="text-xs font-bold text-zinc-900 leading-tight">{device.last_seen}</p>
						</div>
					</div>
				</div>

				<div class="mt-4 flex items-center justify-between">
					<div class="flex items-center gap-2">
						<span class={`rounded-full px-2 py-0.5 text-[8px] font-bold uppercase ${device.status === 'online' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
							{device.status}
						</span>
						<span class="text-[10px] font-bold text-gray-300">•</span>
						<span class="text-[10px] font-bold text-gray-400 uppercase tracking-widest">Firmware v2.4.1</span>
					</div>
					<button class="text-[10px] font-bold text-blue-600 uppercase tracking-widest hover:underline">
						Configure
					</button>
				</div>
			</div>
		{/each}
	</div>
</div>
