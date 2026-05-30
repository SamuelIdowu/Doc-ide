"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/lib/supabase";
import {
    Search,
    Filter,
    SortAsc,
    Plus,
    MoreVertical,
    Calendar,
    Layers,
    FolderPlus,
    ChevronDown,
    Clock
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
    Card,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle
} from "@/components/ui/card";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { CreateWorkspaceModal } from "@/components/workspace/CreateWorkspaceModal";

const workspaces = [
    {
        id: "1",
        title: "Mobile App PRD",
        type: "Product Requirement Doc",
        fileCount: 12,
        lastEdited: "2 mins ago",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDDGEuXxjrMT6OJyQK0RlVdtNNWuhI4mPWf5GMbWyHYNgo5jrcbUDwaYGERtiMOZc1IeSYpNN0jvtUyMwqq5yrn0kNbK1hM1OrvxWCKOixls6XW6mTCDFPMWj-zaLvntBG1XeoQKKACs5bC7m85fu9sZx3BPPSVVhE853dnzv-BnlJIiT4XGqUXdvBcR2tDh2CHFpBnxX7d72Jv7CETRXHE7M5MaRQy7B2-OmrsRmRJRKUiwNX0mqWS4ErMcVwtDjZrcvBZVm5eBJY",
        team: ["https://lh3.googleusercontent.com/aida-public/AB6AXuDdA8qM-hmMrEYoVTiEdXAhwMkRJeTODhiMiGteQc1JfQjpCDhryd9tpdpS8AnD7Oc1NOG89RB7iUyQqxSSsn_BcdjWkaBb8KHlpFDWkCHG-mWBMRW9ACU3nF_oLGAsgzwWT4IqDUM17iPjy36T9OINb6MpBtXyK3VUZsOsBJschO8_vXxh5mddOWJVG-l3eQMvyOuU9fqzHry8HgoMdMywiT-t5CIZennbUh8IUarlfEgC7D1rKk97hgUrfu9CsE7tEJa3gc5s6GQ", "https://lh3.googleusercontent.com/aida-public/AB6AXuC0Jp5XaE9J6Mla40E7ICcAwMIZ39x4mEosu-PaUWS75jYLqAmZAWY3Ebs7tSB1NdOD3SUpLe0iMNlMDhVI2-4IPq6WkSQFPr4lNoOb6Ho6CRzvtrYnPp6iY7Jg7HQjoX9BN3FmJa05t93ncC0ZjSuDreiwPTRStdDr1neCfz02tgCZmFjiI278r00aq6SNt50a9msGRo9TuexFlK3bawxcRUHrDJkmskPA6SBQ2OJtJIfvtw-WWLTYi8rQSjZVYryXCHoHxYokFdY"]
    },
    {
        id: "2",
        title: "Quantum Computing",
        type: "Research Paper",
        fileCount: 5,
        lastEdited: "1 hour ago",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuBU0DIQx1crzvUFnhaLlNZfUl_M0f0yNCX5S3tuIL2fOWfqkMu4Ev8byjKA_q25U0b4e855dacPGVyV7Hu5-UKtSZjz50WNzMAj3Qg2CVKiGZRdgPzW1WBUKz9qy29zabWomBj8Lu8ZPL6vCmqK0_gm0eSlzl1XUAHH8Au-mGIcd0Tgo5dMblXMq2NunCozLyNLlkI8-gNU1dzQyq_WRrO_4QoFLhUXJRIHSuWc-kG-CZ49HLkrsnpUWLSU-JQRlY-O11PLttusUM0",
        team: ["https://lh3.googleusercontent.com/aida-public/AB6AXuDg3HwML_Mg4fIzTvsirzASswSDpLIna-CxbcB8fPQPlM463BHVA-kuFXcqP2dnbXOoGfyXw4EF3FHQVVg5nLQ4YMxenQWOXzoUX9twBV9u6qFJpgHOIkh0TO3JeaA3_ij2yAvo4DF8oqgKKrnEdtvOkJ3xqcA4dEgyU8hTcuw-FjcqDWjE5DRWuhQWaOadYsJOgvYuiyl6TnJtm8aw9JcHeBfMRaLdil_S0n9hkO0omIpAKbpJb1Wr27zfTGkpxLAZsVHWcCzdbUY"]
    },
    {
        id: "3",
        title: "Q4 Marketing Strategy",
        type: "Marketing Plan",
        fileCount: 8,
        lastEdited: "3 hours ago",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuDL4ji_D8JNMNEu3xMq-P1-52VyD4x8u_4iPB15jaYvgMDHfnpf7vpsW9og9IQIS72uH6JzJ8GpX70XbmBaqM_jD4WXEt57LCXV4oNnrPe3Xokj42RJqPFPU1CJGbZoAVcudfLS7dIqHHiBhmWAe0O8jin56bAsrSqugC7G98IQFSn4PZV2R8JjGEB0US-s3j02lQ9iP9uRYyNoGX0UCaf89-qteEjqLODwrrmHJAc8zYMzYBSclOOxbuWd8EXS7SXHrujVxz1TWzM",
        team: ["https://lh3.googleusercontent.com/aida-public/AB6AXuCXJs6GM3q1SjghMGygTlp9Rdr26xsQroBC9EyiyLJHj5gBLtAqpTmBPqfwX5Oiry6SOkGlKaNu8ETKakcApwABy4QB9q-t1KAsV7-iN1vIgi08XQnZp5b2OM_KJmqK1PkEyT_Piv7yhqLtiWnJBJ6XGlawHl5CuGDRy_K85dNH9apznKInz75d6tgTgGLmBj_N_syNg8wuQjcMB8wOV6iDAdQi1ehAToCBBrnYpbnfI8QLTWct_Y7tUgo6rfYPZ2zf-f5Y7MZJJVw"]
    },
    {
        id: "4",
        title: "API Documentation",
        type: "Technical Doc",
        fileCount: 15,
        lastEdited: "Yesterday",
        image: "https://lh3.googleusercontent.com/aida-public/AB6AXuAJRNJZwaHUkR3m_kEsFVkhGS4Cj9gzjfsui_XlI3WFS2e4cqEgjXxO8mrQMjQXWxQo0JIX0kZmfIiZfAA5Z5J-SruIHRrwhJNV2w5a_lTk_OG6_SVDGcUcdzRBwXllFDd20GMJkExotTi2dxpKWvucx0jqygd2PcgO-dSO__OFx7DFQ_KMp5-u01rDMTkhRn2HDd3q-IXNXM46TOxmknJ4tWytTsqHotdBZBKp8DRbAdnoRoJZ6ppdAs5uPw-8Wbsn75u46w7nay0",
        team: ["https://lh3.googleusercontent.com/aida-public/AB6AXuCxbTeYHt4VC9jemg489L3ZafU7PAZIZezGw_Hq8PQmliY_FRF0uZivikIR-4S0lLzsCGQB8plZzH_JGAzkqxroj1FPx-85QOIS-nZUbyKtjcrE8r--GyFvMHmxTXKwoYPgNDnF9lICCc8hUkV-bLLeKsavo2i5rhwP-sZLsn_OCiSBFzaDXwXZRO8O7fvoI8rCKx_we6yPiDrLmXzLL5MTsIjXy3DiiubDmObqCBDKtU8Ka_QCbcYJramRLbKgCP4hFWKmcXE0T4I", "https://lh3.googleusercontent.com/aida-public/AB6AXuBaaZ5CIcqM-gAvQ_K7PrqMmgzFFnxZx9_DueTNnGmu_7OR_vTzcpKdAr1FfUAJHu83NMuvUsPxr5tGKblwiCkEki-CuJo2H4YsFGXGAbuq8d5Mf59pfwWH3Q20vDRFe8oe9qeCXwg5uH_Q5fLWsycDWqYrDc8OyGJ42BnxpBYuPFssMbowzh5WYWp71xtzww4tkCBRYlJG-K6V2HdfKp5Ur2V8VF1TF7YrWABUAakiHlRweMfZjI7cE8vYIR7aVtaCkP2SaIO7_Pw", "https://lh3.googleusercontent.com/aida-public/AB6AXuBzkZEBe2liMPe49Rz3Z0wJcfXFq2v0wrtowq5mVKW4cC0rOWq00WsVre6BirAJbtCFmpUPsZ-AO-xIrwGISQ3kwmgz4mR_5p_X9_uiLQ_VtsgeUhh2SPjjqUYsAYuaSYqxzi8R801qzh-maAOtL1idpJX3af1g2eH80GTws9dyDcCZyV2E21D1R-OVof3ybojjuwEpwoR9cKz9HXU_EyCOBo92UyMlTQdxdbNpLvI9328DApeMFtvh8EBgXf7mQjMl2UfbH5qOTYg"]
    }
];

export default function DashboardPage() {
    const [searchQuery, setSearchQuery] = useState("");
    const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

    const { data: fetchedWorkspaces, isLoading } = useQuery({
        queryKey: ["workspaces"],
        queryFn: async () => {
            const { data: { session } } = await supabase.auth.getSession();
            console.log("[Dashboard] Fetching workspaces, session:", session ? "Found" : "None");

            if (!session) return [];

            const res = await fetch("/api/workspaces", {
                headers: {
                    "Authorization": `Bearer ${session.access_token}`
                }
            });
            if (!res.ok) throw new Error("Failed to fetch workspaces");
            const result = await res.json();
            return result.data;
        }
    });

    const displayWorkspaces = fetchedWorkspaces
        ? fetchedWorkspaces.map((w: any) => ({
            id: w.id,
            title: w.name,
            type: "Workspace",
            fileCount: w.files_count || 0,
            lastEdited: new Date(w.created_at).toLocaleDateString(),
            image: workspaces[0].image,
            team: []
        }))
        : workspaces;

    return (
        <div className="bg-background text-foreground font-sans min-h-screen">
            <div className="relative flex min-h-screen w-full flex-col overflow-x-hidden">
                <div className="layout-container flex h-full grow flex-col">
                    {/* Top Navigation Bar */}
                    <header className="flex items-center justify-between border-b border-border bg-card px-6 py-3 sticky top-0 z-50">
                        <div className="flex items-center gap-3">
                            <div className="flex items-center justify-center bg-primary rounded-xl p-2 text-white shadow-lg shadow-primary/20 rotate-3">
                                <Layers className="w-5 h-5" />
                            </div>
                            <h2 className="text-foreground text-xl font-black leading-tight tracking-tighter uppercase">DocIDE</h2>
                        </div>
                        <div className="flex flex-1 justify-end items-center gap-4 lg:gap-6">
                            <div className="hidden md:flex items-center gap-6 mr-6">
                                <Link href="#" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Templates</Link>
                                <Link href="#" className="text-xs font-bold uppercase tracking-widest text-muted-foreground hover:text-primary transition-colors">Integrations</Link>
                            </div>
                            <div className="flex items-center gap-3">
                                <Button
                                    onClick={() => setIsCreateModalOpen(true)}
                                    className="h-10 px-5 font-bold rounded-xl shadow-md shadow-primary/10"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    <span>New Workspace</span>
                                </Button>
                                <div className="h-8 w-px bg-border mx-1"></div>

                                <DropdownMenu>
                                    <DropdownMenuTrigger asChild>
                                        <button className="flex items-center gap-2 group outline-none">
                                            <Avatar className="size-9 border-2 border-primary/20 group-hover:border-primary transition-all">
                                                <AvatarImage src="https://lh3.googleusercontent.com/aida-public/AB6AXuDwyjMKSZYyQWihI9z2JMn07LbKpp2waT08IFA39zDglfGdZo59uUx-b0fWoAJxtMJ7bQbuY-6208ZmAB6jzqG4T1LohIceEjJ8xjsvFCwiiA1Fqyqv_tk5PFVjuUPsMiB-F4nU2VtruETv4GaLRhwCLe3z9DJXKTAY7H8-y4SKPlUvpWNORHhm9TTqk4rhVi5YMaEUld3NQroGWnwqQ_uE3hwXVf6p8Rs98jTOUL9M_p1PLcKXvRUFSQpX0GB7OXgFU06H9fJaVLo" />
                                                <AvatarFallback>JD</AvatarFallback>
                                            </Avatar>
                                            <ChevronDown className="w-4 h-4 text-muted-foreground group-hover:text-foreground transition-colors" />
                                        </button>
                                    </DropdownMenuTrigger>
                                    <DropdownMenuContent align="end" className="w-56 rounded-xl p-1 border-border">
                                        <DropdownMenuItem className="rounded-lg py-2.5">
                                            <div className="flex flex-col">
                                                <span className="font-bold">John Doe</span>
                                                <span className="text-[10px] text-muted-foreground">john@example.com</span>
                                            </div>
                                        </DropdownMenuItem>
                                        <DropdownMenuItem className="rounded-lg font-medium">Profile Settings</DropdownMenuItem>
                                        <DropdownMenuItem className="rounded-lg font-medium">Workspace Activity</DropdownMenuItem>
                                        <DropdownMenuItem className="rounded-lg font-medium text-red-500">Sign Out</DropdownMenuItem>
                                    </DropdownMenuContent>
                                </DropdownMenu>
                            </div>
                        </div>
                    </header>

                    {/* Main Content Container */}
                    <main className="flex-1 px-4 md:px-10 lg:px-20 py-10 max-w-7xl mx-auto w-full">
                        {/* Header Section */}
                        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4 mb-10">
                            <div className="flex flex-col gap-1.5">
                                <h1 className="text-foreground text-4xl font-black tracking-tighter">My Workspaces</h1>
                                <p className="text-muted-foreground text-sm font-medium tracking-tight">Manage and create your project documents with ease</p>
                            </div>
                            <div className="flex gap-4 text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                                <span className="flex items-center gap-2"><div className="size-2 rounded-full bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.5)]"></div> 12 Active</span>
                                <span className="flex items-center gap-2"><div className="size-2 rounded-full bg-blue-500 opacity-50"></div> 4 Cloud Sync</span>
                            </div>
                        </div>

                        {/* Search and Filters */}
                        <div className="mb-10 flex flex-col md:flex-row gap-4">
                            <div className="flex-1 relative group">
                                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground group-focus-within:text-primary transition-colors z-10" />
                                <Input
                                    className="pl-12 h-14 rounded-2xl bg-card border-border text-sm font-medium focus-visible:ring-primary/20 shadow-sm"
                                    placeholder="Search workspaces by name or template type..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>
                            <Button variant="outline" className="h-14 rounded-2xl gap-2 px-6 border-border font-bold">
                                <Filter className="w-5 h-5 text-muted-foreground" />
                                <span>Filter</span>
                            </Button>
                            <Button variant="outline" className="h-14 rounded-2xl gap-2 px-6 border-border font-bold">
                                <SortAsc className="w-5 h-5 text-muted-foreground" />
                                <span>Sort</span>
                            </Button>
                        </div>

                        {/* Workspace Grid */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
                            {isLoading ? (
                                <div className="col-span-full py-20 text-center text-muted-foreground">Loading workspaces...</div>
                            ) : displayWorkspaces.map((workspace: any) => (
                                <Link key={workspace.id} href={`/workspace/${workspace.id}`}>
                                    <Card className="group overflow-hidden hover:border-primary/50 hover:shadow-2xl hover:shadow-primary/5 transition-all duration-300 border-border cursor-pointer h-full flex flex-col bg-card rounded-2xl">
                                        <div className="aspect-[16/10] w-full bg-muted relative overflow-hidden">
                                            <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-40"></div>
                                            <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 group-hover:rotate-1" src={workspace.image} alt={workspace.title} />
                                            <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-all scale-90 group-hover:scale-100">
                                                <Button size="icon" variant="secondary" className="h-9 w-9 rounded-xl shadow-lg backdrop-blur-md bg-card/80">
                                                    <MoreVertical className="w-4 h-4" />
                                                </Button>
                                            </div>
                                            <div className="absolute inset-0 group-hover:bg-primary/5 transition-colors" />
                                        </div>
                                        <CardHeader className="p-6 pb-0">
                                            <div className="mb-2">
                                                <Badge variant="secondary" className="bg-primary/5 text-primary border-none rounded-lg text-[10px] font-black uppercase tracking-widest px-2 py-0.5">
                                                    {workspace.type}
                                                </Badge>
                                            </div>
                                            <CardTitle className="text-lg font-black tracking-tight group-hover:text-primary transition-colors line-clamp-1">{workspace.title}</CardTitle>
                                            <CardDescription className="flex items-center gap-2 text-xs mt-1 font-semibold text-muted-foreground">
                                                <FolderPlus size={12} />
                                                <span>{workspace.fileCount} Documents</span>
                                            </CardDescription>
                                        </CardHeader>
                                        <CardFooter className="p-6 pt-5 flex items-center justify-between border-t border-border/50 mt-auto bg-secondary/20">
                                            <span className="text-muted-foreground text-[10px] font-black flex items-center gap-1.5 uppercase tracking-widest">
                                                <Clock className="w-3.5 h-3.5" />
                                                {workspace.lastEdited}
                                            </span>
                                            <div className="flex -space-x-2">
                                                {workspace.team.map((avatar: string, i: number) => (
                                                    <Avatar key={i} className="size-6 border-2 border-card shadow-md">
                                                        <AvatarImage src={avatar} />
                                                        <AvatarFallback>U</AvatarFallback>
                                                    </Avatar>
                                                ))}
                                            </div>
                                        </CardFooter>
                                    </Card>
                                </Link>
                            ))}

                            {/* Workspace Card 5 (Empty State / Add New) */}
                            <Card
                                onClick={() => setIsCreateModalOpen(true)}
                                className="group flex flex-col items-center justify-center bg-secondary/30 rounded-2xl border-2 border-dashed border-border h-full min-h-[300px] hover:border-primary/50 hover:bg-card transition-all cursor-pointer"
                            >
                                <div className="size-14 rounded-2xl bg-muted flex items-center justify-center text-muted-foreground group-hover:text-primary group-hover:bg-primary/10 transition-all mb-5 shadow-inner">
                                    <Plus className="w-8 h-8" />
                                </div>
                                <p className="text-foreground font-black text-lg tracking-tight">Create Workspace</p>
                                <p className="text-muted-foreground text-xs text-center px-8 mt-2 line-clamp-2 font-medium">Start a new project or choose from 24+ professional templates</p>
                                <Button variant="ghost" className="mt-6 text-[10px] font-black uppercase tracking-widest text-primary opacity-0 group-hover:opacity-100 transition-all translate-y-2 group-hover:translate-y-0">Browse Templates</Button>
                            </Card>
                        </div>

                        {/* Create Workspace FAB (Mobile/Quick Access) */}
                        <div className="fixed bottom-10 right-10 z-40 hidden md:block">
                            <Button
                                onClick={() => setIsCreateModalOpen(true)}
                                className="h-16 px-8 rounded-2xl shadow-2xl shadow-primary/25 hover:scale-110 active:scale-95 transition-all text-base font-black gap-4 group"
                            >
                                <FolderPlus className="w-6 h-6 rotate-[-10deg] group-hover:rotate-0 transition-transform" />
                                <span className="pr-2 tracking-tight">AI Workspace</span>
                                <Plus className="w-4 h-4 opacity-50" />
                            </Button>
                        </div>
                    </main>

                    <CreateWorkspaceModal
                        isOpen={isCreateModalOpen}
                        onClose={() => setIsCreateModalOpen(false)}
                    />
                </div>
            </div>
        </div>
    );
}
