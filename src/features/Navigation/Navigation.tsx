// src/features/Navigation/Navigation.tsx
import { NavigationList } from "@/features/Navigation/NavigationList";

export function Navigation() {
	return (
		<div className="flex">
			<div className="fixed left-6 top-1/2 -translate-y-1/2 flex-col bg-card rounded-xl shadow-lg p-4 border">
				<NavigationList />
			</div>
		</div>
	);
}
