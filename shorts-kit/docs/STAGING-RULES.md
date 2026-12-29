# Luật dàn cảnh truyện (người xem đã góp ý, không được lặp lại)

Đọc file này trước khi sửa `StickmanStage.tsx`, `staging.ts`, prompt trong `scripts/lib/story_beats.ts`, hoặc trước khi render một truyện dài. Góp ý gốc: 2026-12-26, truyện "Ma Ám Làng Tôi" tập 1 và 2.

## Các lỗi đã gặp và cách chặn

| Lỗi người xem thấy | Nguyên nhân | Luật | Chặn ở đâu |
|---|---|---|---|
| Bác công an chặt cây mà gánh hai xô | Kịch bản gán `carry` cho mọi việc bưng, bê, cầm | `carry_pole` chỉ khi câu nói gánh nước, gánh hàng, quang gánh | `normalizeStaging`, prompt |
| Người xem đứng chật bên phải gốc nhãn | Đám đông chia đều hai bên | Cảnh có vật lớn bên phải: đám đông chỉ đứng bên trái, tối đa 2 người | `noRightCrowd` trong `StickCrowd` |
| Nhân vật tự trôi mà chân đứng yên | Vị trí `third` bị đổi `travel` thành `stand` nhưng vẫn dời tọa độ | Đã dời tọa độ thì phải ở tư thế đi, chạy hoặc đi xe | `thirdPose`, `check-staging` |
| Nhân vật đi ngược (mặt quay một đằng, đi một nẻo) | Hướng nhìn theo người đang nói, hướng đi tính riêng | Người đang đi luôn nhìn về hướng đi; cả nhóm đi cùng một hướng (`travelFlip`) | `resolveGroupFacingAndGaze` |
| Sợ hãi thì ôm đầu, ôm mặt, nhảy dựng, run bần bật | `scared` thành tư thế `panic`; động tác `startle-jump`, `step_back` | Sợ chỉ thể hiện trên **nét mặt** (`mood: shock`), tay chân giữ nguyên, không nhảy, không ôm mặt | `normalizeStaging`, `Stickman`, prompt |
| Ngồi hàng ngang dàn đều, phẳng | Mỗi người một mốc X cố định, cùng một hàng | Ngồi quây nửa vòng tròn: sát nhau, người ngoài gần và to hơn, người giữa xa và nhỏ hơn | `isSeatedGroup`, `groupPlaces`, `DepthSort` |
| Nhà giàu mà vẽ vách ván, nhà cấp bốn | Bối cảnh chọn theo "nhà quê" | Truyện nói giàu thì dùng `rich_house_interior`, `rich_house_yard` ở mọi cảnh nhà đó | `scenery/richHouse.tsx`, prompt |
| Rượt đuổi giật về chỗ cũ ở mỗi câu | Vị trí tính lại từ đầu mỗi câu | Rượt đuổi chạy liên tục qua nhiều câu, tốc độ đều, người bị đuổi ở trước | `chasePlace` |
| Đang đi xe thì mất xe, thành đi bộ; dừng xe nói chuyện là xe biến mất | Chỉ vẽ xe ở câu có chữ "xe" | Xe thuộc về **người đi**: đã lên xe thì mọi câu sau vẫn có xe, kể cả khi dừng lại nói chuyện, cho tới khi truyện nói xuống xe, vứt xe | `keepRides`, `check-staging` (`BIKE LOST`) |
| Chở ba người mà mỗi người một xe | Không có tư thế ngồi sau | `ride: "pillion"`, `seat: 1` hoặc `2` cho người ngồi sau; người cầm lái `ride: "bike"` hoặc `"ebike"` | dữ liệu `lineBeats` |
| Truyện nói ngồi xe lăn mà vẽ đi bộ | Chưa có xe lăn | `ride: "wheelchair"` ở **mọi** câu cho tới khi nhân vật khỏi | dữ liệu `lineBeats` |
| Bạn tới thăm mà bệnh nhân nằm ngủ | `lie` luôn vẽ nhắm mắt | Có khách thì bệnh nhân tỉnh, ngồi tựa trên giường bệnh; chỉ nhắm mắt khi truyện nói ngủ, mê man | `wakePatients`, `check-staging` (`ASLEEP`) |
| Khách thăm ngồi xổm dưới đất, đứng đè lên giường, thừa một chiếc giường | Giường không có chỗ riêng | Giường ở giữa, khách đứng hoặc ngồi ghế hai bên | `bedsidePlaces` |
| Gãy tay mà không thấy bó bột; hoặc bó bột cả trong cảnh kể lại lúc chưa ngã | Thương tích không được ghi vào dữ liệu | `armCast: true` từ lúc bị thương, trừ cảnh hồi tưởng trước đó | dữ liệu `lineBeats` |
| Vừa ngã ngất đã vẽ như xác chết, câu sau lại đứng dậy | `lie_ground` luôn là người chết; câu xen giữa ghi `stand` | Bất tỉnh: `lie_ground` + `mood: "sleepy"` ở mọi câu cho tới khi được đưa đi | dữ liệu `lineBeats` |
| Nhiều người cùng rời đi thì chồng lên nhau, chạy xuyên qua người ở lại | Mỗi người tự tính giờ đi | Cả nhóm đi cùng lúc, cùng hướng, cùng tốc độ, ra phía không có người đứng lại | `groupMove`, `check-staging` (`OVERLAP`) |
| Phụ việc nhà mà cả đám cùng gánh thúng nước | Kịch bản gán `carry` cho tất cả | Mỗi đứa **một việc khác nhau**: bưng bát, quét, rửa, lấy nước… | `CHORES` trong `staging.ts`, prompt |
| Chơi cầu cơ mà ngồi dàn hàng ngang, trong hình không có cái bàn cơ nào | Chưa có hình bàn cầu cơ | `board: {}` ở **mọi** câu của cảnh chơi: bàn nằm **chính giữa**, cả nhóm **chụm đầu quanh bàn**, người thứ năm ngồi xem sau lưng. Xem mục "Cầu cơ" | `boardPlaces`, `SpiritBoard.tsx` |
| Con cơ chạy mà chỉ thấy cả nhóm ngồi | Không có cận cảnh | Câu nào con cơ di chuyển thì `closeUp: true`: cả khung hình chỉ còn mặt bàn và các ngón tay trượt tới đúng chữ được kể | `SpiritBoardCloseUp` |
| Vật thừa cạnh gốc cây bị nhìn nhầm thành bàn cầu cơ | Bối cảnh gắn thêm cỗ hòm, cái giỏ | Chỉ giữ đồ vật mà câu chuyện nhắc tới; món nào thừa thì bỏ | `props` trong `backdrops.json` |
| Đi bộ vội vàng, chân guồng nhanh | Bắt buộc phải ra khỏi hình trước khi hết câu, câu càng ngắn chạy càng nhanh | Đi bộ **từ tốn**: tối đa 140 px/giây, bước dài. Chưa ra khỏi hình thì đi tiếp ở câu sau | `STROLL`, `finishExits` |
| Ngồi quay lưng thì cánh tay xoè dài như cánh dơi | Khuỷu tay tính bằng `ctrl()` (điểm uốn cong) trong khi hình vẽ coi đó là khớp | Khuỷu tay là khớp xương: đặt thẳng tọa độ, tay không bao giờ dài quá 33 + 31 đơn vị | `armsInFront` trong `Stickman.tsx` |
| Truyện kể thu dọn, ra về mà cả nhóm vẫn ngồi | Tư thế ngồi được giữ qua các câu | Câu nói đứng dậy, thu dọn, ra về thì ghi `busy: true` cho người đứng lên | dữ liệu `lineBeats` |
| Hết truyện là tắt luôn | Không có lời kết | Xem mục "Lời kết" bên dưới | `endCard`, `add-ending.ts` |
| Truyện tả ma nữ áo trắng đứng đó mà hình trống trơn, nhân vật sợ khoảng không | Chỉ gắn đạo cụ `dark_figure`, là một vệt bóng gần như không thấy | Câu nào truyện nói ma **có mặt** thì câu đó phải có `ghost: {...}`; xem mục "Ma nữ áo trắng" | `WhiteGhost.tsx`, `check-staging` báo `GHOST MISSING` |
| Người khác giả dạng, người nhà được nhắc tới (bố giả, người mẹ ngăn lại, hàng xóm) mà không vẽ | Dữ liệu chỉ ghi nhân vật chính | Ai **làm hoặc nói** trong câu thì phải đứng trong hình, kể cả vai phụ không có trong danh sách: dùng `name`, `age`, `gender`, `outfit`, `hair` ngay trong câu | xem lại bằng mắt từng câu |
| Chưa tìm thấy mà người bị tìm đã đứng trong hình | Kịch bản giữ mọi người suốt cảnh | Người đang mất tích, đã về, chưa tới thì để trống | xem lại bằng mắt từng câu |
| Đang đứng lại ngồi thụp rồi đứng lên ở từng câu | "Cúi gằm mặt", "buồn", "nghẹn ngào" bị hiểu thành `crouch_inspect` | Giữ nguyên tư thế; chỉ đổi khi câu nói ngồi, quỳ, nhặt, đứng dậy… Buồn thể hiện trên mặt | `keepPosture`, `CROUCH_RE` trong `staging.ts` |
| Bệnh nhân bỗng đứng giữa phòng, giường biến mất | Câu bệnh nhân nói bị ghi `stand` | Ở bệnh viện, ai đã nằm giường thì ở trên giường suốt cảnh, trừ khi truyện nói xuống giường, xuất viện | `wakePatients` |
| Hai người trong phòng mà người đứng đè lên đầu người nằm | Giường ở giữa chỉ tính khi có từ 3 người | Người đứng luôn ở cạnh giường | `StickmanStage` `bedside` |
| Cùng một nhân vật mà tập 1 áo xanh, tập 2 áo vàng; cảnh trước đội khăn, cảnh sau không | Màu lấy theo thứ tự xuất hiện trong từng tập; mũ ghi riêng từng phần | Truyện nhiều tập: khóa `customOutfitColor` cho từng nhân vật, `outfit`, `hair`, `hat` giống nhau ở mọi phần và mọi tập | dữ liệu `lineBeats` |
| "Có xe đưa đón" mà vẽ cô chủ đi bộ | Bối cảnh `village_road` | Đi ô tô thì dùng `vehicle_cab`, mọi người `sit` | dữ liệu, xem lại bằng mắt |
| Họp dân mà đám đông là trẻ con; đưa tang xong, mọi người "về hết" mà vẫn đứng đó; đám tang không có ai | `crowdAge` sai, đám đông giữ nguyên | Đám đông đúng tuổi, đúng lúc: về hết thì `crowd: "none"`, đám tang thì có người nhà và `funeral` | dữ liệu, xem lại bằng mắt |
| Chiếc xe máy đỏ dựng sau lưng cả nhóm, cây đa thừa | Đạo cụ gắn theo chữ "xe", "cây" | Đạo cụ chỉ giữ khi câu chuyện **dùng** tới nó; xe của nhân vật thì vẽ bằng `ride` | dữ liệu `backdrops.json` |
| Cảnh quay cận sai đồ: đồng hồ "hai giờ" chỉ 10 giờ, hộp bánh thành hòm gỗ, hình nền điện thoại thành cuộc gọi | `insert` chọn theo loại đồ vật | `insert: "clock"` phải kèm `label: "2:00"`; hình nền điện thoại: `label: "wallpaper"`; không có đồ khớp thì **đừng** quay cận | `props.tsx` |
| Cây đã cháy trước khi sét đánh | Đạo cụ trong cùng một nơi hiện suốt cảnh | Thứ chỉ xuất hiện về sau (lửa, mưa) thì tách thành bối cảnh khác `seed` | dữ liệu `backdrops.json` |
| Sang phần sau, chỗ ngồi quanh bàn đổi hết, cái bàn biến mất | Mỗi phần (`act`) xếp vai vào ô khác nhau | Cảnh kéo dài qua hai phần: cùng thứ tự người từ trái sang phải, cùng `setPiece`, cùng bối cảnh và `seed` | dữ liệu `lineBeats` |
| Bỗng dưng có người lạ đứng đè lên bàn, lên người khác | Bỏ hẳn ô `left` / `right` khỏi câu thì sân khấu tự vẽ nhân vật mặc định của phần đó | Không có ai thì phải ghi `{"hidden": true}`, đừng xóa ô | dữ liệu `lineBeats` |
| Đã ghi `hidden` mà người chưa tới vẫn hiện từ đầu cảnh | Luật "cùng một nơi thì có mặt suốt cảnh" tự lấp vào | Người thật sự chưa tới, đang mất tích, đã đi khỏi: `{"hidden": true, "away": true}` | `StickmanStage` `awayAt` |
| Truyện nói "mặc nguyên cây trắng" mà vẽ áo xanh | Quần áo được tả ở câu sau, cảnh trước không ai để ý | Đọc hết truyện trước, ghi lại lời tả quần áo rồi áp cho **mọi** câu của đêm đó, cả tập sau. Trắng từ đầu tới chân: `customOutfitColor: "#EFEDE6"` (quần tự trắng theo) | dữ liệu, `ALL_WHITE` trong `Stickman.tsx` |
| Cô chủ cầm lái, tài xế ngồi ghế khách | Trong `vehicle_cab`, ô `left` là người lái | Người lái luôn ở ô `left` | dữ liệu, xem lại bằng mắt |
| Người nằm bất tỉnh tự lật chiều khi người khác nói | Hướng nhìn tính theo người đang nói | Người nằm giữ nguyên chiều; muốn đầu ở bên phải thì `face: "left"` | `StickmanStage` |
| Đi tìm vịt, đi trong vườn mà xách cặp | Tư thế `travel` luôn kèm cái cặp | Truyện vẽ tay không vẽ cặp nữa | `Stickman.tsx` |
| Cận cảnh bàn cơ: tay áo khác màu áo của nhân vật | Đổi màu áo mà quên đổi `board.sleeves` (màu ở đó đã pha tối, tìm theo màu áo gốc sẽ không thấy) | Đổi `customOutfitColor` thì đổi luôn `sleeves` ở mọi câu của cảnh, rồi chụp một ảnh cận cảnh | dữ liệu, xem lại bằng mắt |
| Đũa nằm đè ra mặt ngoài cái chén | Vẽ đũa sau cùng, đè lên thành chén | Đầu đũa nằm **trong** cơm, thành chén che phía trước, đũa để nghiêng, không cắm đứng. Tay cầm ở **phía người ăn**, cán đũa ngả về mình, đầu đũa chúc vào bát (không được chĩa cán ra ngoài) | `Stickman.tsx`, `RiceBowl` trong `MealSet.tsx` |
| Cả mâm ăn suốt hai phút trong lúc bàn chuyện, cãi nhau, uống rượu | Mọi câu trong bữa cơm đều ghi `sit_floor_eat` | Chỉ ăn lúc đầu bữa và ở câu nói về chuyện ăn. Ai nói thì bỏ bát xuống; chuyện trò kéo dài thì cả mâm dừng ăn, bát đặt trên chiếu. Uống rượu: `sit_floor` + `prop: "wine_cup"` (chai rượu tự có trên mâm) | `mealManners` trong `staging.ts`, dữ liệu `lineBeats` |
| "Một mình" mà có hai người | Kịch bản liệt kê thừa người | `present` chỉ gồm người thật sự có mặt | prompt, xem lại bằng mắt |
| Người đuổi chạy vượt qua người bị đuổi (bố đuổi theo Hanh) | Người bị đuổi vẽ bằng `fx`, người đuổi vẽ bằng `travel` + `lead`, hai bên khác tốc độ | Người đuổi luôn ở **phía sau**: dùng `dash` với quãng đường bằng đúng quãng đường của `fx`. Nhảy qua cổng: `fx` có `runup`, `arc`, `over: true`, cảnh phải có cổng | dữ liệu, xem lại bằng mắt (`check-staging` không thấy người vẽ bằng `fx`) |
| Quỳ khóc, van xin mà quay lưng về phía người mình đang nói | `kneel_pray` mặc định quay sang trái | Ghi `face` theo người đang được nói tới: nói với chồng thì quay về chồng, van bà con thì quay về bà con. Không ai đứng chắn ở giữa; "cách một mét" thì phải ở sát thật | dữ liệu, xem lại bằng mắt |
| Đứa bé đứng sát người bị quỷ nhập trong khi cả làng lùi ra xa | Xếp chỗ cho đều khung hình | Trẻ con và người xem đứng **cùng phía với các cụ**, cách xa chỗ nguy hiểm; chỉ người câu chuyện nói tiến lên mới lại gần | dữ liệu, xem lại bằng mắt |
| Lời kể nói cắm nhang, lắc lục lạc mà hình chỉ đứng yên | Thiếu hình cho đồ cúng | Vẽ đủ từng bước theo lời kể: khấn, bó nhang cắm xuống đất, hai nén cho hai người, nhang cháy ngắn dần, nhang tàn thì mới ngất. Dùng `fx` `joss` (`v: "bundle"` hoặc nén lẻ, `n` = phần trăm đã cháy) và `prop: "rattle"`, `"rattle_incense"` | dữ liệu, xem lại bằng mắt |
| Thêm `cut` ở giữa cảnh làm người ở các câu **trước** đó nhảy chỗ | `cut` chia lại nhóm câu nên chỗ đứng tự động tính lại | Cảnh nào sửa vị trí thì ghi `x` rõ cho mọi người ở mọi câu của cảnh, render cả cảnh. `x` chỉ có tác dụng khi câu đó có `zone` (thường là `[0, 1920]`) | `patch.ts --check` |
| Đạp xe tới nơi, vừa dừng thì cả người lẫn xe quay ngược lại (bác Mộc sang nhà ông nội) | Xe dừng luôn vẽ hướng sang phải | Dừng xe vẫn giữ hướng lúc đi tới | `cameInFlip` trong `StickmanStage.tsx` |
| Kể tuột xích, dắt bộ, bỏ xe lại mà hình vẫn ngồi trên yên, hoặc không thấy xe | Xe chỉ vẽ kèm người đang cưỡi | Người xuống xe thì xe vẽ riêng bằng `bikes` ở mọi câu của cảnh. Dắt bộ: đổi `x` của người, `bikes[].from` đi cùng quãng đường và thời gian (175 px/giây). Vứt xe: `lie: 1` | `keepRides` (có `bikes` thì không còn ngồi trên xe), dữ liệu |

Các từ dễ hiểu nhầm: "xua đuổi", "đánh đuổi" không phải rượt đuổi. "Giục cả nhóm bỏ chạy" là lời nói, chưa ai chạy.

## Cầu cơ (và mọi trò chơi quanh một cái bàn)

Ghi trong `lineBeats[].board`, ở mọi câu từ lúc lấy bàn ra tới lúc cất đi:

| Trường | Ý nghĩa |
|---|---|
| `noPiece: true` | con cơ chưa được đặt lên bàn |
| `candles: true` | có nến hai bên |
| `hands: true` | ngón tay đang đặt trên con cơ |
| `to: ["L", "A", "N"]` | con cơ trượt lần lượt tới từng chữ rồi nằm lại ở chữ cuối. Có đủ A–Y, 1–9, CÓ, THĂNG, KHÔNG, THẦN, THÁNH, MA, QUỶ |
| `ring: 2` | con cơ xoay 2 vòng |
| `shake: true` | con cơ rung |
| `closeUp: true` | chỉ hiện mặt bàn và ngón tay. Dùng cho **mọi câu con cơ di chuyển**; câu đối thoại thì quay lại cảnh cả nhóm để thấy nét mặt |
| `sleeves: [...]` | màu tay áo của bốn người chơi, theo thứ tự L1, L2, R2, R1 |
| `down: true` | bàn bị hất đổ |

Chỗ ngồi: `boardSeat` của từng người là `L1`, `R1` (góc gần), `L2`, `R2` (góc xa), `back` (ngồi xem phía sau). Đổi chỗ thì họ đi bộ sang, không nhảy vị trí. Truyện mới không ghi gì thì `findBoard` tự nhận ra cảnh cầu cơ khi có ít nhất 4 câu nhắc tới, nhưng vẫn phải xem lại bằng mắt.

## Ma nữ áo trắng

Đặt `ghost` vào **mọi** câu mà truyện nói cô ta đang ở đó (không chiếm ô nhân vật nào). Câu không có `ghost` thì cô ta mờ dần rồi mất.

| Trường | Ý nghĩa |
|---|---|
| `x`, `y`, `k` | chỗ đứng (0–1920), độ cao so với mặt đất (âm là bay lên), cỡ người (1 = người lớn) |
| `view: "back"` / `"front"` | quay lưng, tóc dài chấm đất / quay mặt lại. Đổi giữa hai câu thì cô ta tự xoay người |
| `face` | `blank` mặt đen kịt, `terror` hốc mắt đen lưỡi đỏ, `smile` cười mỉm |
| `pose` | `point` chỉ tay, `offer` bưng đĩa bánh, `wave` vẫy, `branch` ngồi trên cành, `sit` / `sit_wave` ngồi |
| `to`, `fast` | trong câu đó cô ta lướt tới chỗ này |
| `washroom: true` | ngồi trong nhà vệ sinh mở cửa |
| `speak: true` | đang nói |

Truyện tả quay lưng thì vẽ quay lưng cho tới đúng câu cô ta quay lại; đừng để lộ mặt sớm. Đứng cách nhân vật ít nhất 250 px. Khi đã dùng `ghost` thì bỏ đạo cụ `dark_figure` ở câu đó.

## Làng Bắc Bộ, đình, ao, ma quân (Sau Lũy Tre Làng, 2026-12-27)

Bối cảnh vẽ sẵn trong `scenery/dinhLang.tsx`: `dinh_yard`, `dinh_interior`, `dinh_back`, `pond_nghe`, `gao_tree`, `da_tree`, `battlefield`, `gate_yard`. Đổi trạng thái bằng `state`: `tran` (bia chữ Trấn), `blood`, `broken`, `birds`, `ash`, `drained`, `shut`, `storm`, `ruined`, `gap`, `door_open`, `green`, `incense_out`, `mat`, `gate_open`, `gate_broken`.

Ma quỷ và đồ vật của **một** câu ghi trong `backdrops.json` ở `scene.fx` (`specters.tsx`, `specterThings.tsx`): tướng cưỡi ngựa, quân âm binh, hình nhân áo trắng, đầu người, quạ, đứa trẻ, quan tài, chó, người bị nhập bò bốn chân (`dogman`), ngựa không người… Danh sách ở `FxItem` trong `scenery/types.ts`.

| Lỗi | Luật |
|---|---|
| Truyện miền xuôi mà vẽ nhà sàn, núi | "Bác **Mộc, cháu**…" bỏ dấu thành "moc chau" nên bị nhận là Mộc Châu. Địa danh vùng cao phải có chữ "tỉnh", "cao nguyên" đi trước; điểm vùng cao phải lớn hơn điểm miền xuôi (`story_world.ts`) |
| Người bị đè giữ dưới đất mà vẽ như xác chết | `lie_ground`: mặt `angry`, `cry`, `happy`, `scheming`, `confused` là đang tỉnh; `sleepy` là ngất; mặt khác là chết |
| Người đứng đè lên vật chính (quan tài, mâm cúng, ma) | `zone: [x1, x2]` trong `lineBeats`: cả nhóm và đám đông chỉ đứng trong khoảng này. Cần đúng một chỗ thì ghi `x` cho từng người |
| Cùng một nơi nhưng đã sang lúc khác, người cũ còn nằm đó hoặc đi ra đi vào vô cớ | `cut: true` ở dòng đầu của cảnh mới: xếp lại chỗ, không ai đi vào đi ra |
| Người được kể là đã về, đã được đưa vào nhà mà vẫn đứng | `away` từ đúng câu họ rời đi |
| Cõng người trên lưng | `fx: [{k: "boy", v: "coat"}]` đặt sát sau lưng người cõng (đứa bé trùm áo mưa) |
| Cảnh đêm tối om, không thấy ma | Câu có ma, có chiến trận: `tension: 0`; các câu khác tối đa 1 |
| Đi bộ chậm rề, trôi qua màn hình | Đi bộ luôn 175 px/giây, đi xe 300. Câu chuyện dài trên đường: mỗi câu một phông (`backdrops.json`), có lúc đứng lại nói, KHÔNG kéo chậm. `check-staging` báo SLOWWALK khi dưới 125 px/giây |
| Đám đông bị đẩy trôi khi nhân vật đi ngang | Người đứng xem giữ nguyên chỗ. Riêng đám tang (`crowd: funeral`) thì cả đoàn bước theo sau; xe tang dùng `to` cùng tốc độ |
| Đi xe cả phút chỉ một cảnh, xe bò từng chút | Nhiều câu `travel` chung một phông | Mỗi câu một phông, xe chạy thật bằng `x` + `dash: [từ, tới]` khoảng 290 px/giây, người đi đầu xuất phát ở x 640 đến 860 |
| Té xe, vứt xe xong là xe biến mất | Xe chỉ được vẽ khi có người ngồi | `bikes: [{of: "fifth", x, lie: 1}]` ở **mọi** câu cho tới khi có người lấy xe: `lie: 1` nằm trên đường, `rot` + `sunk` cắm xuống ruộng, `from` để văng ra; người khác lái xe đó thì ghi `bikeOf` |
| Người bất tỉnh lúc nhắm mắt lúc mở mắt | Mỗi câu một `mood` | Từ lúc té tới khi vào viện giữ một kiểu mặt: `mood: "dead"` (mắt X), kể cả khi được chở giữa hai người (`seat: 1`). Té rồi nằm luôn trong cùng câu: `later: {at, pose, mood}` |
| Người khám, người cạy, người đưa đồ đứng xa vật | Ghi `x` để đứng sát (cách 150–200 px). Câu sau đổi `x` thì tự đi bộ tới, không nhảy chỗ |
| Nhắc tới xà beng mà không thấy | `prop: "crowbar"` (chống dưới đất) hoặc `"crowbar_up"` (giơ cao bằng hai tay) |
| Đang thức mà vẽ nhắm mắt | `awake: true` với `pose: "lie_bed"`: mở mắt, gối tay, nằm nói chuyện được. `"brow"` = tay vắt trán, `"quilt"` = cuộn trong chăn. Người tới nói chuyện thì đứng sát đầu giường |
| Đuổi theo mà chạy vượt qua | `dash: [x1, x2]` cho người đuổi, cùng quãng đường với `to` của người bị đuổi, cách sau khoảng 430 px |
| Chữ góc bàn cầu cơ lòi ra ngoài, chân đè lên bàn, nến che chữ | Đã sửa trong `SpiritBoard.tsx` và `BOARD_SEATS`. Khi hất bàn (`board.down`) mọi người tự bật dậy, nép sang trái |
| Cờ lệnh nhìn giống cờ nước | Cờ của quân ma viết chữ 令, không vẽ hình tròn hay ngôi sao vàng |

Cách làm khi AI chia cảnh sai nhiều: đọc hết lời kể rồi tự viết **bảng cảnh** (từ câu nào tới câu nào, ở đâu, lúc nào, ai có mặt, ai làm gì), sinh dữ liệu từ bảng đó, chỉ nhờ AI chọn nét mặt và âm thanh. Kiểm tra lại: câu nào cũng thuộc một cảnh; người đang nói có mặt trong hình, trừ lời kể lại.

## Lời kết (bắt buộc với mọi truyện dài)

- Tập cuối, hoặc truyện một tập: "Câu chuyện đến đây là hết. Cảm ơn các bạn đã lắng nghe…"
- Còn tập sau: "Cảm ơn các bạn đã lắng nghe. Câu chuyện còn tiếp, mời các bạn đón xem phần …"
- Có giọng đọc và có thẻ chữ trên hình (`ContinueCard`).

Truyện tạo mới từ studio tự có lời kết (`endCard` trong `scripts/lib/ai_studio.ts`). Video cũ chưa có thì chạy lệnh dưới đây; lệnh chỉ đọc thêm một câu, không đọc lại cả truyện:

```bash
bun scripts/add-ending.ts <video-id>                                     # tập cuối
bun scripts/add-ending.ts <video-id> --next=hai "--next-title=PHẦN 2"    # còn tiếp
```

Truyện đã có câu "Còn tiếp" kiểu cũ mà chưa có lời cảm ơn thì lệnh trên từ chối: phải **thay** câu cuối đó, không thêm câu thứ hai. Tập cuối mà cốt truyện còn bỏ ngỏ thì nói "Câu chuyện tạm dừng tại đây", đừng nói "đến đây là hết".

## Bắt buộc trước khi render

```bash
bun scripts/check-staging.tsx <video-id>
```

Lệnh này không render. Nó dựng từng câu trong bộ nhớ và báo `SLIDE` (trôi), `BACKWARD` (đi ngược), `PANIC` (ôm đầu), `BUCKETS` (gánh xô sai), `OVERLAP` (chồng lên nhau khi đi), `BIKE LOST` (mất xe giữa chừng), `ASLEEP` (bệnh nhân ngủ trước mặt khách). Truyện 1 tiếng mất vài phút; chia bằng `--from-line` / `--to-line` để chạy song song. Phải ra **0 problem(s)**.

Công cụ không thấy được: bối cảnh sai giàu nghèo, thừa người, thừa đồ vật, thương tích và xe lăn bị quên, vật đè lên nhau, thiếu món đồ chính của câu chuyện. Vì vậy phải **chụp mỗi câu một khung hình, đọc lời từng câu và so với hình** trước khi render cả tập.

Mỗi phần (hook, problem, layer1…) được xử lý riêng. Nếu một chuyến xe kéo dài qua ranh giới hai phần thì ghi `ride: "bike"` vào câu đầu của phần sau.

Sau khi sửa code dùng chung (`src/shared/figures/**`), render bằng `--force`. Bộ nhớ đệm từng phần chỉ theo dõi file của riêng video nên nếu không có `--force` nó sẽ ghép lại hình cũ.

## Đoạn prompt dùng lại khi nhờ AI viết hoặc sửa phân cảnh

```
- Đọc nghĩa đen từng câu: ai có mặt, đang làm gì, ở đâu. "Một mình" = đúng một người.
- Cầm rìu, cưa, bưng, bê, xách: KHÔNG gánh xô. Chỉ gánh khi câu nói "gánh".
- Sợ hãi: chỉ đổi nét mặt (shock), giữ nguyên tư thế. Không ôm đầu, không run.
- Ai di chuyển thì chân phải bước, mặt nhìn về hướng đi; người đi cùng cũng phải đi, kể cả lúc nói chuyện.
- Nhiều người ngồi: ngồi quây gần nhau, có người trước người sau.
- Đang đi xe thì vẫn ngồi trên xe, kể cả khi dừng lại nói chuyện, cho tới khi truyện nói xuống xe.
- Chở nhau thì ngồi chung một xe. Ngồi xe lăn thì câu nào cũng ngồi xe lăn cho tới khi khỏi.
- Thăm người ốm: người ốm TỈNH, nằm tựa hoặc ngồi trên giường nói chuyện; khách ở hai bên giường.
- Bị thương (bó bột, băng đầu) thì giữ vết thương ở mọi câu sau đó; cảnh kể lại trước khi bị thương thì không có.
- Phụ việc nhà: mỗi người một việc khác nhau.
- Đi bộ từ tốn, bước dài, không vội; ai rời đi thì đi hẳn ra khỏi hình, không biến mất.
- Chơi cầu cơ, đánh bài, xem chung một món đồ: món đó ở GIỮA, mọi người chụm đầu quanh nó.
- Con cơ di chuyển: cận cảnh mặt bàn và ngón tay, trượt tới đúng chữ câu chuyện nói.
- Món đồ câu chuyện nhắc tới thì phải thấy trong hình; món không nhắc tới thì đừng vẽ.
- Câu nói đứng dậy, thu dọn, ra về: mọi người đứng lên thật.
- Nhà giàu: rich_house_interior / rich_house_yard. Nhà nghèo: rural_mud_*. Giữ nguyên cả truyện.
- Đám đông tối đa 4 người, không đứng che vật chính của cảnh.
- Cuối truyện: cảm ơn đã lắng nghe; còn tập sau thì nói còn tiếp.
```

## Render: tận dụng máy

- Máy hiện tại: GTX 970, 8 luồng CPU, 16 GB RAM. Hình vẽ bằng GPU (ANGLE) và CPU, nén video bằng CPU (`libx264`).
- `bun run render <id>` tự chạy **2 tiến trình × 4 tab**. Đo trên cùng một đoạn: 1 tiến trình × 6 tab được 12,5 khung/giây, 2 × 4 được 15,2 khung/giây. 3 × 3 không nhanh hơn 2 × 4 mà tốn RAM hơn. Tắt bằng `RENDER_LANES=1`.
- Nén bằng GPU (NVENC) trong lúc render cần driver NVIDIA từ 551.76 trở lên (máy đang là 536.23). Đã thử NVENC bằng ffmpeg khác: tốc độ không tăng, vì chỗ chậm là vẽ hình chứ không phải nén.
- Mỗi lần gói video, Remotion chép 1,4 GB vào thư mục Temp trên ổ C. Lệnh render tự xoá sau khi xong. Nếu bị tắt giữa chừng thì xoá tay các thư mục `remotion-webpack-bundle-*`.
- Trước khi render cả tập, làm vài đoạn 5 giây cho người dùng duyệt.

## Sửa góp ý trên video đã render: chỉ render đoạn có sửa

Không render lại cả tập. `scripts/patch.ts` render đúng các câu đã sửa rồi ghép vào video cũ (không nén lại phần còn lại):

    bun scripts/patch.ts <id> --lines=39-40,504-622 --plan      # xem sẽ render đoạn nào, dài bao nhiêu
    bun scripts/patch.ts <id> --lines=39-40,504-622 --render --check
    bun scripts/patch.ts <id> --lines=39-40,504-622 --join      # thêm --audio-lines=261-262 nếu có đổi giọng
    bun scripts/normalize.ts <id> && bun scripts/encode.ts <id>

- `--check` so khung hình ở hai đầu mỗi đoạn với video cũ; báo JUMP thì nới thêm câu.
- Sửa tiếp một đoạn đã render: thêm `--redo` với đúng các câu đó. Bản gốc của từng phần nằm trong `chunks/before-patch/`.
- Ổ C phải trống vài GB, hoặc đặt TEMP sang ổ D: ổ đầy thì ffmpeg đứt giữa chừng (EPIPE).
