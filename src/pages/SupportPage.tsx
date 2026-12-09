import { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { TicketStatusBadge } from '../components/StatusLabel';
import { useDemoStore } from '../context/DemoStoreContext';
import { formatShortDate } from '../lib/demoRepository';
import type { SupportTicket } from '../types/store';

export function SupportPage() {
  const { state, activeCustomer: customer, submitTicket } = useDemoStore();

  const [name, setName] = useState(customer?.name ?? '');
  const [email, setEmail] = useState(customer?.email ?? '');
  const [orderNumber, setOrderNumber] = useState('');
  const [topic, setTopic] = useState<SupportTicket['topic']>('Order & Delivery');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submittedNotice, setSubmittedNotice] = useState(false);

  const visibleTickets = customer
    ? state.tickets.filter(
        (t) =>
          t.customerId === customer.id ||
          t.customerEmail.toLowerCase() === customer.email.toLowerCase(),
      )
    : [];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitTicket({
      customerName: name,
      customerEmail: email,
      orderNumber,
      topic,
      subject,
      message,
    });
    setSubject('');
    setMessage('');
    setSubmittedNotice(true);
  };

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-8 py-8 space-y-10">
      <div className="space-y-2 border-b border-[#e5dfd2] pb-5">
        <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#9b7752]">
          Placeholder Contact Details &amp; Demo Support Queue
        </p>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold tracking-[-0.03em] text-[#173f35]">
          Help Center &amp; Store Policies
        </h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-6 space-y-6">
          <form
            onSubmit={handleSubmit}
            className="p-6 bg-white border border-[#e5dfd2] rounded-[9px] space-y-4"
          >
            <div className="flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#b89555]" aria-hidden="true" />
              <h2 className="text-lg font-bold text-[#173f35]">Submit Support Inquiry</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sup-name" className="block text-xs text-[#4a554e] mb-1">
                  Your Name
                </label>
                <input
                  id="sup-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
              </div>
              <div>
                <label htmlFor="sup-email" className="block text-xs text-[#4a554e] mb-1">
                  Email
                </label>
                <input
                  id="sup-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="sup-topic" className="block text-xs text-[#4a554e] mb-1">
                  Topic
                </label>
                <select
                  id="sup-topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as SupportTicket['topic'])}
                  className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
                >
                  <option value="Order & Delivery">Order &amp; Delivery</option>
                  <option value="M-Pesa Verification">M-Pesa Verification</option>
                  <option value="Returns & Exchanges">Returns &amp; Exchanges</option>
                  <option value="Product Inquiry">Product Inquiry</option>
                </select>
              </div>
              <div>
                <label htmlFor="sup-order" className="block text-xs text-[#4a554e] mb-1">
                  Order Number (Optional)
                </label>
                <input
                  id="sup-order"
                  type="text"
                  value={orderNumber}
                  onChange={(e) => setOrderNumber(e.target.value)}
                  placeholder="e.g. NV-10482"
                  className="w-full px-3 py-2 text-sm font-mono uppercase bg-white border border-[#dedad2] rounded-[6px]"
                />
              </div>
            </div>

            <div>
              <label htmlFor="sup-subject" className="block text-xs text-[#4a554e] mb-1">
                Subject
              </label>
              <input
                id="sup-subject"
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your question"
                className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
              />
            </div>

            <div>
              <label htmlFor="sup-msg" className="block text-xs text-[#4a554e] mb-1">
                Message
              </label>
              <textarea
                id="sup-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe your question..."
                className="w-full px-3 py-2 text-sm bg-white border border-[#dedad2] rounded-[6px]"
              />
            </div>

            {submittedNotice && (
              <p className="p-3 text-xs bg-[#e9f2e8] text-[#47724a] font-medium rounded-[6px]">
                Demo ticket logged locally. Staff can reply under /staff/service.
              </p>
            )}

            <button
              type="submit"
              className="px-5 py-2.5 bg-[#173f35] text-white text-sm font-semibold rounded-[6px] hover:bg-[#3a3631] cursor-pointer"
            >
              Submit Support Ticket
            </button>
          </form>

          <div className="p-5 bg-[#f5f1e8] border border-[#e5dfd2] rounded-[9px] space-y-3 text-xs text-[#4a554e]">
            <h3 className="text-sm font-bold text-[#173f35]">
              Placeholder Contact &amp; Legal Notice
            </h3>
            <p>
              <strong>Store Address:</strong> {state.settings.placeholderAddress}
            </p>
            <p>
              <strong>Support Email / Phone:</strong> {state.settings.placeholderSupportEmail} ·{' '}
              {state.settings.placeholderSupportPhone}
            </p>
            <p>
              <strong>Placeholder Terms &amp; Privacy:</strong> All product descriptions, Kenyan
              retail addresses, M-Pesa Paybill numbers, returns policies, and customer records in
              this application are non-binding demo placeholders for evaluation only.
            </p>
          </div>
        </div>

        <div className="lg:col-span-6 space-y-4">
          <h2 className="text-lg font-bold text-[#173f35]">
            Demo Ticket Threads ({visibleTickets.length})
          </h2>

          {visibleTickets.length === 0 ? (
            <p className="p-6 bg-white border border-[#e5dfd2] rounded-[9px] text-sm text-[#677068]">
              No support tickets recorded yet.
            </p>
          ) : (
            <div className="space-y-4">
              {visibleTickets.map((ticket) => (
                <div
                  key={ticket.id}
                  className="p-5 bg-white border border-[#e5dfd2] rounded-[9px] space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-mono text-[#677068]">
                        {ticket.ticketNumber} · {ticket.topic}
                        {ticket.orderNumber ? ` · ${ticket.orderNumber}` : ''}
                      </p>
                      <h3 className="text-base font-bold text-[#173f35] mt-0.5">
                        {ticket.subject}
                      </h3>
                    </div>
                    <TicketStatusBadge status={ticket.status} />
                  </div>

                  <div className="space-y-2 pt-2 border-t border-[#f0ede6]">
                    {ticket.messages.map((msg) => (
                      <div
                        key={msg.id}
                        className={`p-3 rounded-[7px] text-xs space-y-1 ${
                          msg.sender === 'staff'
                            ? 'bg-[#e9f2e8]/60 border border-[#526b55]/20'
                            : 'bg-[#f5f1e8] border border-[#e5dfd2]'
                        }`}
                      >
                        <div className="flex justify-between text-[#677068]">
                          <span className="font-semibold text-[#173f35]">{msg.senderName}</span>
                          <span>{formatShortDate(msg.createdAt)}</span>
                        </div>
                        <p className="text-[#4a554e]">{msg.body}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
