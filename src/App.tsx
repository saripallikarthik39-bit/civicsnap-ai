{/* Impact Stats Bar */}
        <div className="grid grid-cols-3 gap-3">
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 text-center shadow-sm">
            <p className="text-xl font-bold text-slate-900">{reports.length}</p>
            <p className="text-[11px] font-medium text-slate-500">Total Reports</p>
          </div>
          <div className="bg-white rounded-xl border border-red-200 p-3.5 text-center shadow-sm">
            <p className="text-xl font-bold text-red-600">
              {reports.filter((r) => r.severity === 'Critical' && r.status !== 'Resolved').length}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Critical Open</p>
          </div>
          <div className="bg-white rounded-xl border border-emerald-200 p-3.5 text-center shadow-sm">
            <p className="text-xl font-bold text-emerald-600">
              {reports.filter((r) => r.status === 'Resolved').length}
            </p>
            <p className="text-[11px] font-medium text-slate-500">Resolved</p>
          </div>
        </div>
