import React, { useState } from 'react';
import { Camera, ImagePlus, Save, X } from 'lucide-react';
import { Artisan } from '../types';

interface EditStudioModalProps {
  artisan: Artisan;
  onClose: () => void;
  onSave: (updated: Artisan) => void;
}

export const EditStudioModal: React.FC<EditStudioModalProps> = ({
  artisan,
  onClose,
  onSave,
}) => {
  const [studioName, setStudioName] = useState(artisan.studioName);
  const [name, setName] = useState(artisan.name);
  const [location, setLocation] = useState(artisan.location);
  const [avgLeadDays, setAvgLeadDays] = useState(artisan.avgLeadDays);
  const [bio, setBio] = useState(artisan.bio);
  const [greenCommitment, setGreenCommitment] = useState(artisan.greenCommitment);
  const [avatar, setAvatar] = useState(artisan.avatar);
  const [coverImage, setCoverImage] = useState(artisan.coverImage);

  const readResizedImage = (
    file: File,
    maxW: number,
    maxH: number,
    cb: (dataUrl: string) => void
  ) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(maxW / img.width, maxH / img.height, 1);
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          cb(canvas.toDataURL('image/jpeg', 0.85));
        } else {
          cb(reader.result as string);
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studioName.trim() || !name.trim()) return;
    onSave({
      ...artisan,
      studioName: studioName.trim(),
      name: name.trim(),
      location: location.trim(),
      avgLeadDays: avgLeadDays.trim(),
      bio: bio.trim(),
      greenCommitment: greenCommitment.trim(),
      avatar,
      coverImage,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="max-h-[92vh] w-full max-w-2xl space-y-4 overflow-y-auto rounded-3xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-center justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-[#132A2E]">
              Chỉnh sửa hồ sơ gian hàng
            </h2>
            <p className="text-xs text-[#496267]">
              Cập nhật ảnh bìa, ảnh đại diện, câu chuyện xưởng và cam kết Xanh SDG 12.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1 text-[#496267] hover:bg-[#EFF2D8]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Cover & Avatar Preview + Uploaders */}
        <div className="relative overflow-hidden rounded-2xl border border-[#81B0B2]/40 bg-[#EFF2D8]">
          <img
            src={coverImage}
            alt="Ảnh bìa gian hàng"
            className="h-36 w-full object-cover"
          />
          <label className="absolute right-3 top-3 inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-[#00738C] shadow-xs hover:bg-white">
            <ImagePlus className="h-3.5 w-3.5" />
            Đổi ảnh bìa
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) readResizedImage(f, 1200, 480, setCoverImage);
                e.target.value = '';
              }}
            />
          </label>

          <div className="flex items-center gap-3 bg-white/95 px-4 py-3">
            <label className="group relative h-14 w-14 shrink-0 cursor-pointer overflow-hidden rounded-xl border-2 border-[#00738C]">
              <img src={avatar} alt={name} className="h-full w-full object-cover" />
              <span className="absolute inset-0 flex items-center justify-center bg-black/45 opacity-0 transition-opacity group-hover:opacity-100">
                <Camera className="h-4 w-4 text-white" />
              </span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) readResizedImage(f, 320, 320, setAvatar);
                  e.target.value = '';
                }}
              />
            </label>
            <div className="text-xs">
              <p className="font-bold text-[#132A2E]">Ảnh đại diện xưởng / nghệ nhân</p>
              <p className="text-[11px] text-[#496267]">Bấm vào ảnh để tải ảnh mới từ thiết bị</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#496267]">
              Tên gian hàng / Xưởng
            </label>
            <input
              required
              value={studioName}
              onChange={(e) => setStudioName(e.target.value)}
              className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#496267]">
              Tên nghệ nhân phụ trách
            </label>
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#496267]">
              Địa phương / Làng nghề
            </label>
            <input
              required
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-[#496267]">
              Thời gian chế tác trung bình
            </label>
            <input
              required
              value={avgLeadDays}
              onChange={(e) => setAvgLeadDays(e.target.value)}
              placeholder="Ví dụ: 4–6 ngày"
              className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] px-3.5 py-2.5 text-sm text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#496267]">
            Giới thiệu xưởng &amp; Câu chuyện khởi nghiệp
          </label>
          <textarea
            rows={3}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] p-3 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-[#496267]">
            Cam kết Xanh (Vật liệu tự nhiên &amp; Bao bì SDG 12)
          </label>
          <textarea
            rows={2}
            value={greenCommitment}
            onChange={(e) => setGreenCommitment(e.target.value)}
            className="w-full rounded-xl border border-[#81B0B2]/50 bg-[#FAFAF7] p-3 text-xs text-[#132A2E] focus:border-[#00738C] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-[#81B0B2] px-5 py-2.5 text-xs font-semibold text-[#132A2E]"
          >
            Hủy
          </button>
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#00738C] px-6 py-2.5 text-xs font-bold text-white hover:bg-[#005A6E]"
          >
            <Save className="h-3.5 w-3.5" />
            Lưu thay đổi gian hàng
          </button>
        </div>
      </form>
    </div>
  );
};
