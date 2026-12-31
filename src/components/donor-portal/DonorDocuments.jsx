function DonorDocuments({ documents }) {
    // Which receipt is open on screen
    const [openId, setOpenId] = React.useState(null);

    // A date like 2026-12-31 is a calendar day: show that day, not the day before
    const showDate = (value) => {
        const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(value || ''));
        const day = m ? new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3])) : new Date(value);
        return isNaN(day) ? '' : day.toLocaleDateString();
    };

    const fileName = (doc) => {
        const day = String(doc.date || '').slice(0, 10) || 'gift';
        return `receipt-${day}.txt`;
    };

    const handleDownload = (doc) => {
        try {
            const blob = new Blob([doc.text || ''], { type: 'text/plain;charset=utf-8' });
            const url = URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.download = fileName(doc);
            document.body.appendChild(link);
            link.click();
            link.remove();
            setTimeout(() => URL.revokeObjectURL(url), 1000);
            window.showToast?.(`Downloaded ${fileName(doc)}`, 'success');
        } catch (error) {
            console.error('DonorDocuments: download failed:', error);
            window.showToast?.("The receipt didn't download. Try again.", 'error');
        }
    };

    return (
        <div className="space-y-6">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                <h2 className="text-2xl font-bold text-gray-900 mb-6">My Documents</h2>

                {documents.length > 0 ? (
                    <div className="space-y-3">
                        {documents.map(doc => (
                            <div key={doc.id} className="border border-gray-200 rounded-lg hover:shadow-md transition-shadow">
                            <div className="flex items-center justify-between p-4">
                                <div className="flex items-center gap-4">
                                    <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center text-2xl">
                                        📄
                                    </div>
                                    <div>
                                        <div className="font-semibold text-gray-900">{doc.name}</div>
                                        <div className="text-sm text-gray-600">
                                            {showDate(doc.date)}
                                            {doc.type === 'tax-receipt' && ' • Tax Receipt'}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => setOpenId(openId === doc.id ? null : doc.id)}
                                        aria-expanded={openId === doc.id}
                                        aria-controls={`receipt-${doc.id}`}
                                        className="px-4 py-2 border border-purple-600 text-purple-700 hover:bg-purple-50 rounded-lg transition-colors"
                                    >
                                        {openId === doc.id ? 'Hide' : 'View'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleDownload(doc)}
                                        className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                                    >
                                        Download
                                    </button>
                                </div>
                            </div>
                            {openId === doc.id && (
                                <pre id={`receipt-${doc.id}`} className="mx-4 mb-4 p-4 bg-gray-50 border border-gray-200 rounded-lg text-sm text-gray-900 whitespace-pre-wrap font-sans">
                                    {doc.text}
                                </pre>
                            )}
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12 text-gray-400">
                        <div className="text-6xl mb-4">📄</div>
                        <p className="text-lg">No documents available</p>
                        <p className="text-sm mt-2">Your theatre's receipts for your gifts will appear here</p>
                    </div>
                )}
            </div>
        </div>
    );
}

window.DonorDocuments = DonorDocuments;

console.log('✅ DonorDocuments component loaded');
