package io.github.lochiz1516.irahanda;

import android.os.Bundle;
import android.os.CancellationSignal;
import android.os.ParcelFileDescriptor;
import android.print.PageRange;
import android.print.PrintAttributes;
import android.print.PrintDocumentAdapter;

/**
 * Prints the report on A4 without margins, whatever paper or printer is chosen.
 *
 * <p>report.css is made for exactly that size. All the work is done by the page's own adapter,
 * which this class only passes on to.
 */
final class A4Report extends PrintDocumentAdapter {

    static final PrintAttributes PAPER = new PrintAttributes.Builder()
            .setMediaSize(PrintAttributes.MediaSize.ISO_A4)
            .setMinMargins(PrintAttributes.Margins.NO_MARGINS)
            .setResolution(new PrintAttributes.Resolution("300", "300 dpi", 300, 300))
            .setColorMode(PrintAttributes.COLOR_MODE_COLOR)
            .build();

    private final PrintDocumentAdapter page;

    A4Report(PrintDocumentAdapter page) {
        this.page = page;
    }

    @Override
    public void onStart() {
        page.onStart();
    }

    @Override
    public void onLayout(PrintAttributes before, PrintAttributes chosen,
            CancellationSignal cancel, LayoutResultCallback callback, Bundle extras) {
        page.onLayout(before, PAPER, cancel, callback, extras);
    }

    @Override
    public void onWrite(PageRange[] pages, ParcelFileDescriptor file,
            CancellationSignal cancel, WriteResultCallback callback) {
        page.onWrite(pages, file, cancel, callback);
    }

    @Override
    public void onFinish() {
        page.onFinish();
    }
}
