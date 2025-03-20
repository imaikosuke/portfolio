"use client";

import Image from "next/image";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { TypingAnimation } from "@/components/animations/TypingAnimation";

// スキルアイコンコンポーネント
function SkillBadge({ name, className }: { name: string; className?: string }) {
	return (
		<span
			className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${className}`}
		>
			{name}
		</span>
	);
}

// 統計情報コンポーネント
function StatItem({ value, label }: { value: string; label: string }) {
	return (
		<div className="text-center">
			<div className="text-2xl font-bold">{value}</div>
			<div className="text-sm text-muted-foreground">{label}</div>
		</div>
	);
}

export default function Home() {
	// タイピングアニメーション用のテキスト
	const titles = ["Software Engineer", "University Student", "Blogger", "I Love Next.js"];

	return (
		<div className="flex-grow flex items-center justify-center md:ml-28">
			<div className="container max-w-5xl px-4 md:px-6">
				<div className="flex flex-col md:flex-row items-center gap-12">
					{/* 左側：テキスト情報 */}
					<div className="md:w-1/2 space-y-6">
						<p className="text-primary text-lg font-medium">My Name is</p>
						<h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight">
							imaikosuke
						</h1>

						{/* タイピングアニメーション */}
						<div className="h-8">
							<TypingAnimation titles={titles} />
						</div>

						{/* 自己紹介文 */}
						<p className="text-muted-foreground">
							I am a senior university student and software engineer. I specialize in
							modern web frontend development and am passionate about creating
							applications with a focus on user experience.
						</p>
					</div>

					{/* 右側：画像と回転する線 */}
					<div className="md:w-1/2 flex justify-center">
						<div className="relative">
							{/* 回転する赤い線 */}
							<div className="absolute inset-0 w-full h-full">
								<svg className="w-full h-full animate-spin-slow" viewBox="0 0 200 200">
									<defs>
										<linearGradient
											id="circleGradient"
											x1="0%"
											y1="0%"
											x2="100%"
											y2="100%"
										>
											<stop offset="0%" stopColor="hsl(var(--primary))" />
											<stop offset="100%" stopColor="hsl(var(--primary) / 0.2)" />
										</linearGradient>
									</defs>
									{/* 途切れた円の部分（複数のパスで表現） */}
									<path
										d="M100,10 A90,90 0 0,1 180,100"
										stroke="url(#circleGradient)"
										strokeWidth="3"
										fill="none"
									/>
									<path
										d="M180,100 A90,90 0 0,1 130,180"
										stroke="url(#circleGradient)"
										strokeWidth="3"
										fill="none"
										strokeDasharray="5,5"
									/>
									<path
										d="M130,180 A90,90 0 0,1 40,150"
										stroke="url(#circleGradient)"
										strokeWidth="3"
										fill="none"
									/>
									<path
										d="M40,150 A90,90 0 0,1 20,70"
										stroke="url(#circleGradient)"
										strokeWidth="3"
										fill="none"
										strokeDasharray="7,7"
									/>
									<path
										d="M20,70 A90,90 0 0,1 100,10"
										stroke="url(#circleGradient)"
										strokeWidth="3"
										fill="none"
									/>
								</svg>
							</div>

							{/* 画像 */}
							<div className="relative z-10 w-60 h-60 md:w-72 md:h-72 rounded-full overflow-hidden">
								<Image
									src="/imaikosuke-icon-transparent.png"
									alt="Profile picture"
									fill
									className="object-contain"
									priority
								/>
							</div>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
