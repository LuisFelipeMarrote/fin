import "dotenv/config";
import { CreateWebServer } from "./CreateWebServer.js";

const app = await CreateWebServer();

const PORT = process.env.PORT || 7001;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
