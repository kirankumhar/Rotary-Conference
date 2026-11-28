import { Head, Link, usePage } from '@inertiajs/react';

export default function Dashboard() {
    const { auth } = usePage().props;

    return (
        <div className="min-h-screen bg-gray-100">
            <Head title="Admin Dashboard" />

            <nav className="border-b border-gray-200 bg-white">
                <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                    <div className="text-lg font-semibold text-gray-800">
                        Rotary Conference — Admin
                    </div>

                    <div className="flex items-center gap-4">
                        <span className="text-sm text-gray-600">
                            {auth.admin?.name} ({auth.admin?.email})
                        </span>
                        <Link
                            href={route('admin.logout')}
                            method="post"
                            as="button"
                            className="rounded-md bg-gray-800 px-3 py-1.5 text-sm font-medium text-white hover:bg-gray-700"
                        >
                            Log out
                        </Link>
                    </div>
                </div>
            </nav>

            <main className="py-12">
                <div className="mx-auto max-w-7xl sm:px-6 lg:px-8">
                    <div className="overflow-hidden bg-white shadow-sm sm:rounded-lg">
                        <div className="p-6 text-gray-900">
                            Welcome to the Admin Dashboard, {auth.admin?.name}!
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}
