"use client";

import { useState, useMemo } from "react";
import { Search } from "lucide-react";
import { IssueCard } from "@/components/issues/IssueCard";
import { issueCategories } from "@/lib/types";
import type { Issue } from "@/lib/types";

const FILTER_ALL = "All Reports";

export function IssueListClient({ issues }: { issues: Issue[] }) {
    const [activeFilter, setActiveFilter] = useState(FILTER_ALL);
    const [searchQuery, setSearchQuery] = useState("");

    const filteredIssues = useMemo(() => {
        let result = issues;

        // Category filter
        if (activeFilter !== FILTER_ALL) {
            result = result.filter((issue) => issue.category === activeFilter);
        }

        // Search filter
        const q = searchQuery.trim().toLowerCase();
        if (q) {
            result = result.filter(
                (issue) =>
                    issue.title.toLowerCase().includes(q) ||
                    issue.description.toLowerCase().includes(q) ||
                    issue.category.toLowerCase().includes(q) ||
                    issue.location?.address?.toLowerCase().includes(q)
            );
        }

        return result;
    }, [issues, activeFilter, searchQuery]);

    const filterOptions = [FILTER_ALL, ...issueCategories];

    return (
        <>

            <div className="square-tools">
                <label className="relative">
                    <Search aria-hidden="true" className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <input aria-label="Search reports" type="search" placeholder="Search reports or locations"
                        value={searchQuery} onChange={event => setSearchQuery(event.target.value)}
                        className="w-full h-11 pl-10 pr-3 text-sm" />
                </label>
                <select aria-label="Filter reports by category" value={activeFilter}
                    onChange={event => setActiveFilter(event.target.value)}>
                    {filterOptions.map(option => <option key={option} value={option}>{option}</option>)}
                </select>
                <span role="status">{filteredIssues.length} {filteredIssues.length === 1 ? 'report' : 'reports'}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 lg:gap-8">
                {filteredIssues.length > 0 ? (
                    filteredIssues.map((issue) => (
                        <IssueCard key={issue.id} issue={issue} />
                    ))
                ) : (
                    <div className="square-empty col-span-full flex flex-col items-center justify-center py-16 text-center">
                        <Search className="mb-4 h-8 w-8 text-primary" aria-hidden="true" />
                        <p className="text-lg font-headline font-bold text-foreground">
                            No reports found
                        </p>
                        <p className="text-on-surface-variant mt-2 font-body text-sm">
                            {searchQuery
                                ? `No results matching "${searchQuery}"`
                                : activeFilter === FILTER_ALL ? "Be the first to report an issue in your community." : `No issues in the "${activeFilter}" category yet.`}
                        </p>
                        {(searchQuery || activeFilter !== FILTER_ALL) && (
                            <button
                                onClick={() => {
                                    setSearchQuery("");
                                    setActiveFilter(FILTER_ALL);
                                }}
                                className="mt-4 px-5 py-2 rounded-full bg-primary/10 text-primary font-headline text-sm font-bold hover:bg-primary/20 transition-colors"
                            >
                                Clear Filters
                            </button>
                        )}
                    </div>
                )}
            </div>
        </>
    );
}
