package games.kotosmena.shift;
import android.app.Activity;
import android.os.Bundle;
import android.webkit.WebView;
import android.view.View;
public class ShiftActivity extends Activity {
    private WebView game;
    private void immersive() {
        getWindow().getDecorView().setSystemUiVisibility(5894);
    }
    @Override public void onCreate(Bundle state) {
        super.onCreate(state);
        immersive();
        setVolumeControlStream(android.media.AudioManager.STREAM_MUSIC);
        game = new WebView(this);
        game.setBackgroundColor(0xff0c161b);
        game.getSettings().setJavaScriptEnabled(true);
        game.getSettings().setDomStorageEnabled(true);
        game.getSettings().setAllowContentAccess(false);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        setContentView(game);
        game.loadUrl("file:///android_asset/index.html");
    }
    @Override public void onWindowFocusChanged(boolean focus){super.onWindowFocusChanged(focus); if(focus) immersive();}
    @Override protected void onPause(){game.evaluateJavascript("window.audioAway && audioAway(); window.pauseGame && pauseGame()",null);game.onPause();super.onPause();}
    @Override protected void onResume(){super.onResume();game.onResume();game.evaluateJavascript("window.audioBack && audioBack()",null);}
    @Override public void onBackPressed(){game.evaluateJavascript("window.backGame ? backGame() : true", result -> {if ("true".equals(result)) finish();});}
}
