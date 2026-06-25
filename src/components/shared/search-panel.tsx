'use client';

import { useState, useEffect, useRef } from 'react';
import { useAppStore } from '@/stores/app-store';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Search, X, User, Calendar, ArrowRight } from 'lucide-react';

export function SearchPanel() {
  const { navigateTo, user } = useAppStore();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<{ users: unknown[]; appointments: unknown[] } | null>(null);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (query.length < 2) {
        setResults(null);
        return;
      }
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await res.json();
        setResults(data.results || null);
      } catch {
        setResults(null);
      }
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-3xl mx-auto p-4 sm:p-6">
        <div className="flex items-center gap-3 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              ref={inputRef}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search patients, doctors, appointments..."
              className="pl-10 pr-10 h-12 text-base"
            />
            {query && (
              <button onClick={() => { setQuery(''); setResults(null); }} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="h-4 w-4 text-muted-foreground" />
              </button>
            )}
          </div>
        </div>

        {loading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full" />
          </div>
        )}

        {results && !loading && (
          <div className="space-y-6">
            {results.users && results.users.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">People</h3>
                <div className="space-y-2">
                  {(results.users as Array<Record<string, unknown>>).map((u) => (
                    <Card key={u.id as string} className="cursor-pointer hover:bg-accent/50 transition-colors">
                      <CardContent className="p-3 flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-primary/10 text-primary">
                            {(u.name as string)?.charAt(0)?.toUpperCase() || '?'}
                          </AvatarFallback>
                        </Avatar>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{u.name as string}</p>
                          <p className="text-sm text-muted-foreground truncate">{u.email as string}</p>
                        </div>
                        <Badge variant="secondary" className="capitalize">{u.role as string}</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {results.appointments && results.appointments.length > 0 && (
              <div>
                <h3 className="text-sm font-medium text-muted-foreground mb-3 uppercase tracking-wider">Appointments</h3>
                <div className="space-y-2">
                  {(results.appointments as Array<Record<string, unknown>>).map((a) => (
                    <Card key={a.id as string} className="cursor-pointer hover:bg-accent/50 transition-colors">
                      <CardContent className="p-3 flex items-center gap-3">
                        <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <Calendar className="h-5 w-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium truncate">{(a.id as string).slice(-8)}</p>
                          <p className="text-sm text-muted-foreground">{a.date as string} at {a.time as string}</p>
                        </div>
                        <Badge>{a.status as string}</Badge>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}

            {(!results.users || results.users.length === 0) && (!results.appointments || results.appointments.length === 0) && (
              <div className="text-center py-12">
                <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
                <p className="text-muted-foreground">No results found for &quot;{query}&quot;</p>
              </div>
            )}
          </div>
        )}

        {!results && !loading && query.length < 2 && (
          <div className="text-center py-12">
            <Search className="h-12 w-12 text-muted-foreground mx-auto mb-3" />
            <p className="text-lg font-medium mb-1">Search Anything</p>
            <p className="text-muted-foreground">Find patients, doctors, or appointments by name, email, or ID</p>
          </div>
        )}
      </div>
    </div>
  );
}
