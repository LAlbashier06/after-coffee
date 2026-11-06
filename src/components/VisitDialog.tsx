import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';

export default function VisitDialog() {
  return <Dialog>
    <DialogTrigger asChild><Button className="visit-trigger enhanced" size="lg">plan your Visit</Button></DialogTrigger>
    <DialogContent className="visit-dialog">
      <DialogHeader><DialogTitle>Meet you in Gagalangin.</DialogTitle><DialogDescription>After Coffee PH</DialogDescription></DialogHeader>
      <address>630 Del Fierro St.<br/>Gagalangin, Tondo, Manila</address>
      <dl className="dialog-hours"><div><dt>Monday–Saturday</dt><dd>3–11 PM</dd></div><div><dt>Sunday</dt><dd>Closed</dd></div></dl>
      <div className="dialog-actions">
        <Button asChild size="lg"><a href="https://www.google.com/maps/dir/?api=1&destination=630+Del+Fierro+St,+Gagalangin,+Tondo,+Manila" target="_blank" rel="noopener noreferrer">Open directions<span className="sr-only"> in Google Maps, new tab</span></a></Button>
        <Button asChild variant="outline" size="lg"><a href="tel:+639496238146">Call the shop</a></Button>
      </div>
    </DialogContent>
  </Dialog>;
}
