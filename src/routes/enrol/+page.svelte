<script>
	import { 
		Fingerprint, 
		User, 
		IdCard, 
		Smartphone, 
		Activity, 
		CheckCircle2, 
		AlertCircle,
		ArrowRight,
		Loader2
	} from 'lucide-svelte';

	let name = $state('');
	let employeeId = $state('');
	let selectedDevice = $state('');
	let status = $state('idle'); // idle, enrolling, success, error
	let errorMessage = $state('');

	let devices = $state([
		{ id: 'esp-01', name: 'Main Entrance' },
		{ id: 'esp-02', name: 'Rear Gate' }
	]);

	async function startEnrolment() {
		if (!name || !employeeId || !selectedDevice) {
			status = 'error';
			errorMessage = 'Please fill all fields';
			return;
		}

		status = 'enrolling';
		try {
			const res = await fetch('/api/enrol/initiate', {
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: JSON.stringify({ name, employee_id: employeeId, device_id: selectedDevice })
			});
			
			const result = await res.json();
			if (!result.status) {
				status = 'error';
				errorMessage = result.message;
				return;
			}
			
			// Start polling for enrolment confirmation
			pollEnrolmentStatus();
		} catch (e) {
			status = 'error';
			errorMessage = 'Failed to initiate enrolment';
		}
	}

	async function pollEnrolmentStatus() {
		const interval = setInterval(async () => {
			if (status !== 'enrolling') {
				clearInterval(interval);
				return;
			}

			try {
				const res = await fetch('/api/users');
				const data = await res.json();
				if (data.status) {
					const found = data.users.find(u => u.employee_id === employeeId);
					if (found) {
						status = 'success';
						clearInterval(interval);
					}
				}
			} catch (e) {
				console.error('Polling failed', e);
			}
		}, 3000);
	}

	function resetForm() {
		name = '';
		employeeId = '';
		status = 'idle';
		errorMessage = '';
	}
</script>

<div class="mt-32 px-6 pb-24">
	<div class="relative overflow-hidden rounded-[2.5rem] bg-zinc-900 p-8 text-white shadow-2xl shadow-zinc-900/40">
		<div class="absolute -top-12 -right-12 h-40 w-40 rounded-full bg-blue-500/20 blur-3xl"></div>
		<div class="absolute -bottom-12 -left-12 h-40 w-40 rounded-full bg-indigo-500/10 blur-3xl"></div>
		
		<div class="relative flex flex-col items-center text-center">
			<div class="mb-4 flex h-20 w-20 items-center justify-center rounded-4xl bg-white/10 backdrop-blur-md">
				<Fingerprint class="h-10 w-10 text-white" />
			</div>
			<h2 class="text-2xl font-bold">New Enrolment</h2>
			<p class="mt-2 text-sm text-gray-400">Add a new user to the biometric scanner</p>
		</div>
	</div>

	<div class="mt-8 space-y-6">
		{#if status === 'idle' || status === 'error'}
			<div class="space-y-4">
				<div class="relative group">
					<User class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-zinc-900" />
					<input 
						type="text" 
						placeholder="Full Name" 
						bind:value={name}
						class="w-full h-14 pl-12 pr-6 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-zinc-900 outline-none focus:ring-4 focus:ring-zinc-900/5 transition-all"
					/>
				</div>

				<div class="relative group">
					<IdCard class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-zinc-900" />
					<input 
						type="text" 
						placeholder="Employee / Student ID" 
						bind:value={employeeId}
						class="w-full h-14 pl-12 pr-6 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-zinc-900 outline-none focus:ring-4 focus:ring-zinc-900/5 transition-all"
					/>
				</div>

				<div class="relative group">
					<Smartphone class="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 group-focus-within:text-zinc-900" />
					<select 
						bind:value={selectedDevice}
						class="w-full h-14 pl-12 pr-6 rounded-2xl border border-gray-100 bg-white text-sm font-bold text-zinc-900 outline-none appearance-none focus:ring-4 focus:ring-zinc-900/5 transition-all"
					>
						<option value="" disabled>Select Device</option>
						{#each devices as device}
							<option value={device.id}>{device.name}</option>
						{/each}
					</select>
				</div>
			</div>

			{#if status === 'error'}
				<div class="flex items-center gap-3 rounded-2xl bg-red-50 p-4 text-red-600">
					<AlertCircle class="w-5 h-5 shrink-0" />
					<p class="text-xs font-bold">{errorMessage}</p>
				</div>
			{/if}

			<button 
				onclick={startEnrolment}
				class="flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-zinc-900 text-lg font-bold text-white shadow-xl shadow-zinc-900/20 active:scale-95 transition-all"
			>
				Start Enrolment <ArrowRight class="w-5 h-5" />
			</button>
		{:else}
			<div class="flex flex-col items-center justify-center py-12 text-center animate-slide-up">
				{#if status === 'enrolling'}
					<div class="relative flex items-center justify-center h-40 w-40">
						<div class="absolute inset-0 rounded-full border-4 border-zinc-100"></div>
						<div class="absolute inset-0 rounded-full border-4 border-zinc-900 border-t-transparent animate-spin"></div>
						<Fingerprint class="w-16 h-16 text-zinc-900" />
					</div>
					<h3 class="mt-8 text-xl font-bold text-zinc-900">Waiting for Finger</h3>
					<p class="mt-2 text-sm text-gray-500">Please place user's finger on the sensor of <br/><strong>Main Entrance</strong></p>
					
					<button 
						onclick={() => status = 'idle'}
						class="mt-8 text-xs font-bold text-red-500 uppercase tracking-widest"
					>
						Cancel Procedure
					</button>
				{:else if status === 'success'}
					<div class="flex h-32 w-32 items-center justify-center rounded-full bg-green-50 text-green-600">
						<CheckCircle2 class="w-16 h-16" />
					</div>
					<h3 class="mt-8 text-xl font-bold text-zinc-900">Success!</h3>
					<p class="mt-2 text-sm text-gray-500">User <strong>{name}</strong> has been enrolled successfully.</p>
					
					<button 
						onclick={resetForm}
						class="mt-8 flex h-14 px-8 items-center justify-center gap-2 rounded-2xl border border-gray-200 bg-white font-bold text-zinc-900 shadow-sm active:scale-95"
					>
						Enroll Another
					</button>
				{/if}
			</div>
		{/if}
	</div>
</div>
