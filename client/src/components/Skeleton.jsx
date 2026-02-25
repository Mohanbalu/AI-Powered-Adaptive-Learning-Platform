// Reusable Skeleton Components for Loading States

export const SkeletonCard = ({ className = "" }) => (
    <div className={`card animate-pulse ${className}`}>
        <div className="h-full bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
    </div>
)

export const SkeletonText = ({ width = "w-full", height = "h-4", className = "" }) => (
    <div className={`${width} ${height} bg-slate-200 dark:bg-slate-700 rounded animate-pulse ${className}`}></div>
)

export const SkeletonCircle = ({ size = "w-10 h-10", className = "" }) => (
    <div className={`${size} bg-slate-200 dark:bg-slate-700 rounded-full animate-pulse ${className}`}></div>
)

export const SkeletonButton = ({ className = "" }) => (
    <div className={`h-10 w-32 bg-slate-200 dark:bg-slate-700 rounded-lg animate-pulse ${className}`}></div>
)

export const SkeletonStatCard = () => (
    <div className="card p-4 animate-pulse">
        <div className="flex justify-between items-start mb-2">
            <SkeletonText width="w-16" height="h-4" />
            <div className="w-9 h-9 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
        </div>
        <SkeletonText width="w-12" height="h-8" className="mb-1" />
        <SkeletonText width="w-20" height="h-3" />
    </div>
)

export const SkeletonModuleCard = () => (
    <div className="card overflow-hidden animate-pulse">
        <div className="h-40 bg-slate-200 dark:bg-slate-700"></div>
        <div className="p-6 space-y-3">
            <SkeletonText width="w-3/4" height="h-6" />
            <SkeletonText width="w-full" height="h-4" />
            <SkeletonText width="w-5/6" height="h-4" />
            <div className="flex gap-2 pt-2">
                <SkeletonText width="w-16" height="h-6" />
                <SkeletonText width="w-20" height="h-6" />
            </div>
        </div>
    </div>
)

export const SkeletonTable = ({ rows = 5, columns = 4 }) => (
    <div className="card overflow-hidden animate-pulse">
        <div className="overflow-x-auto">
            <table className="w-full">
                <thead className="bg-slate-100 dark:bg-slate-800">
                    <tr>
                        {Array.from({ length: columns }).map((_, i) => (
                            <th key={i} className="px-6 py-3">
                                <SkeletonText width="w-24" height="h-4" />
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {Array.from({ length: rows }).map((_, rowIndex) => (
                        <tr key={rowIndex} className="border-t border-slate-200 dark:border-slate-700">
                            {Array.from({ length: columns }).map((_, colIndex) => (
                                <td key={colIndex} className="px-6 py-4">
                                    <SkeletonText width="w-32" height="h-4" />
                                </td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    </div>
)

export const SkeletonList = ({ items = 5 }) => (
    <div className="space-y-4">
        {Array.from({ length: items }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-slate-200 dark:border-slate-700 animate-pulse">
                <div className="flex items-center gap-3 flex-1">
                    <SkeletonCircle size="w-12 h-12" />
                    <div className="flex-1 space-y-2">
                        <SkeletonText width="w-40" height="h-4" />
                        <SkeletonText width="w-24" height="h-3" />
                    </div>
                </div>
                <SkeletonText width="w-20" height="h-6" />
            </div>
        ))}
    </div>
)

export const SkeletonForm = ({ fields = 4 }) => (
    <div className="space-y-6">
        {Array.from({ length: fields }).map((_, i) => (
            <div key={i} className="space-y-2 animate-pulse">
                <SkeletonText width="w-32" height="h-4" />
                <div className="h-10 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
            </div>
        ))}
        <SkeletonButton className="w-full" />
    </div>
)

export const SkeletonProfile = () => (
    <div className="card p-6 animate-pulse">
        <div className="flex items-center gap-6 mb-6">
            <SkeletonCircle size="w-24 h-24" />
            <div className="flex-1 space-y-3">
                <SkeletonText width="w-48" height="h-6" />
                <SkeletonText width="w-64" height="h-4" />
                <SkeletonText width="w-40" height="h-4" />
            </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="space-y-2">
                    <SkeletonText width="w-24" height="h-4" />
                    <SkeletonText width="w-full" height="h-5" />
                </div>
            ))}
        </div>
    </div>
)

export const SkeletonChart = ({ height = "h-[350px]" }) => (
    <div className="card animate-pulse">
        <div className="flex items-center justify-between mb-6">
            <SkeletonText width="w-40" height="h-6" />
            <div className="flex gap-4">
                <SkeletonText width="w-16" height="h-4" />
                <SkeletonText width="w-16" height="h-4" />
            </div>
        </div>
        <div className={`${height} bg-slate-200 dark:bg-slate-700 rounded-lg`}></div>
    </div>
)

export const SkeletonAssessment = () => (
    <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="card p-8 animate-pulse">
            <SkeletonText width="w-64" height="h-8" className="mb-6" />
            <div className="space-y-6">
                {Array.from({ length: 5 }).map((_, i) => (
                    <div key={i} className="space-y-3">
                        <SkeletonText width="w-full" height="h-5" />
                        <div className="space-y-2 pl-4">
                            {Array.from({ length: 4 }).map((_, j) => (
                                <div key={j} className="flex items-center gap-3">
                                    <SkeletonCircle size="w-4 h-4" />
                                    <SkeletonText width="w-3/4" height="h-4" />
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>
            <div className="flex justify-between mt-8">
                <SkeletonButton />
                <SkeletonButton />
            </div>
        </div>
    </div>
)

export const SkeletonCodeEditor = () => (
    <div className="space-y-4">
        <div className="card p-4 animate-pulse">
            <SkeletonText width="w-48" height="h-6" className="mb-4" />
            <SkeletonText width="w-full" height="h-4" className="mb-2" />
            <SkeletonText width="w-5/6" height="h-4" />
        </div>
        <div className="card p-4 animate-pulse">
            <div className="h-96 bg-slate-200 dark:bg-slate-700 rounded-lg"></div>
        </div>
        <div className="flex justify-end gap-3">
            <SkeletonButton />
            <SkeletonButton className="w-40" />
        </div>
    </div>
)
