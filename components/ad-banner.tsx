'use client';

export function AdBanner() {
  return (
    <div className="w-full border-b bg-gray-50/50">
      <div className="container mx-auto px-4 py-3">
        <div className="flex flex-col items-center justify-center min-h-[50px] md:min-h-[90px]">
          <p className="text-xs text-muted-foreground mb-2">Advertisement</p>
          <div
            id="ad-slot-top-banner"
            className="w-full flex justify-center items-center bg-white border border-dashed border-gray-300 rounded min-h-[50px] md:min-h-[90px]"
          >
            <span className="text-xs text-muted-foreground">
              Ad Space - Google AdSense code goes here
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
